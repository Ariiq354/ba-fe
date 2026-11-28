<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { PenarikanTabungan, SaldoSimpanan } from "../model";
import InputRupiah from "~/components/input/InputRupiah.vue";
import { apiFetch, useApi } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { extractErrorMessage } from "~/utils/error";
import { formatRupiah } from "~/utils/format";
import { MAX_INT32 } from "~/utils/validation";
import { getSaldoSimpananModalKey } from "../data";
import { paymentMethodOptions, penarikanSchema } from "../model";

const { userId, memberName, refresh } = defineProps<{
  userId: number;
  memberName: string;
  refresh: () => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();

const formId = useId();
const isLoading = shallowRef(false);
const state = reactive({
  userId,
  metodePembayaran: undefined as PenarikanTabungan["metodePembayaran"] | undefined,
  nilaiTransaksi: undefined as number | undefined,
  keterangan: "",
});

const {
  data: balance,
  status: balanceStatus,
  error: balanceError,
  refresh: refreshBalance,
} = useApi<SaldoSimpanan>("/api/v1/simpanan/saldo", {
  key: getSaldoSimpananModalKey(userId),
  query: { userId },
  watch: false,
  getCachedData: () => undefined,
});

const schema = computed(() => {
  const currentBalance = balance.value;
  return penarikanSchema.refine(
    (data) => !!currentBalance && data.nilaiTransaksi <= currentBalance.saldoEfektif,
    {
      path: ["nilaiTransaksi"],
      message: "Nominal melebihi saldo efektif atau saldo belum tersedia",
    },
  );
});
const maxAmount = computed(() =>
  balance.value ? Math.max(1, Math.min(balance.value.saldoEfektif, MAX_INT32)) : MAX_INT32,
);
const insufficientBalance = computed(
  () => balanceStatus.value === "success" && !!balance.value && balance.value.saldoEfektif <= 0,
);
const ready = computed(
  () =>
    !!state.metodePembayaran &&
    balanceStatus.value === "success" &&
    !!balance.value &&
    balance.value.saldoEfektif > 0,
);

async function onSubmit(event: FormSubmitEvent<PenarikanTabungan>) {
  if (isLoading.value || !ready.value) return;
  isLoading.value = true;
  try {
    await apiFetch("/api/v1/simpanan/mutasi/penarikan", {
      method: "POST",
      body: event.data,
    });
  } catch (error) {
    useToastError(
      "Gagal Mengajukan Transaksi",
      extractErrorMessage(error, "Pengajuan gagal disimpan. Silakan coba lagi."),
    );
    isLoading.value = false;
    return;
  }
  useToastSuccess("Pengajuan Berhasil", "Transaksi menunggu persetujuan admin.");
  emit("close");
  runSafeRefresh(refresh);
}
</script>

<template>
  <UModal
    title="Tarik Tabungan"
    :description="`Untuk ${memberName}`"
    :dismissible="!isLoading"
    :close="isLoading ? false : { onClick: () => emit('close') }"
  >
    <template #body>
      <UForm
        :id="formId"
        :schema="schema"
        :state="state"
        :disabled="isLoading"
        class="space-y-5"
        @submit="onSubmit"
      >
        <UFormField label="Nominal penarikan" name="nilaiTransaksi" required>
          <InputRupiah
            v-model="state.nilaiTransaksi"
            :max="maxAmount"
            :disabled="isLoading || (balance?.saldoEfektif ?? 0) <= 0"
          />
        </UFormField>
        <UFormField label="Metode penarikan" name="metodePembayaran" required>
          <USelectMenu
            v-model="state.metodePembayaran"
            :items="paymentMethodOptions"
            value-key="value"
            placeholder="Pilih metode penarikan"
            :search-input="false"
            class="w-full"
          />
        </UFormField>
        <div class="space-y-3">
          <UAlert
            v-if="balanceError"
            role="alert"
            title="Saldo belum dapat dimuat"
            color="error"
            variant="subtle"
            :actions="[{ label: 'Coba lagi', color: 'error', onClick: () => refreshBalance() }]"
          />
          <div v-else class="flex items-center justify-between gap-4 text-sm" aria-live="polite">
            <span class="text-muted">Saldo tersedia</span>
            <USkeleton v-if="balanceStatus === 'pending'" class="h-5 w-28" />
            <span v-else class="font-medium tabular-nums">
              {{ balance ? formatRupiah(balance.saldoEfektif) : "—" }}
            </span>
          </div>
          <UAlert
            v-if="!balanceError && insufficientBalance"
            title="Saldo tidak mencukupi"
            description="Belum ada saldo yang bisa ditarik."
            color="warning"
            variant="subtle"
          />
        </div>
        <UFormField label="Keterangan" name="keterangan">
          <UTextarea
            v-model="state.keterangan"
            placeholder="Tambahkan keterangan (opsional)"
            :rows="2"
            :maxrows="4"
            autoresize
            class="w-full"
          />
        </UFormField>
      </UForm>
    </template>
    <template #footer>
      <div class="flex w-full gap-3 sm:justify-end">
        <UButton
          color="neutral"
          variant="outline"
          class="flex-1 justify-center sm:flex-none"
          :disabled="isLoading"
          @click="emit('close')"
        >
          Batal
        </UButton>
        <UButton
          type="submit"
          :form="formId"
          class="flex-1 justify-center sm:flex-none"
          :loading="isLoading"
          :disabled="!ready"
        >
          Ajukan
        </UButton>
      </div>
    </template>
  </UModal>
</template>
