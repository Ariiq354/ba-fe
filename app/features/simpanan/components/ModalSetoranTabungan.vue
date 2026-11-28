<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { SetoranTabungan } from "../model";
import InputRupiah from "~/components/input/InputRupiah.vue";
import { apiFetch } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { extractErrorMessage } from "~/utils/error";
import { paymentMethodOptions, setoranTabunganSchema } from "../model";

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
  metodePembayaran: undefined as SetoranTabungan["metodePembayaran"] | undefined,
  nilaiTransaksi: undefined as number | undefined,
  keterangan: "",
});
const ready = computed(() => !!state.metodePembayaran);

async function onSubmit(event: FormSubmitEvent<SetoranTabungan>) {
  if (isLoading.value || !ready.value) return;
  isLoading.value = true;
  try {
    await apiFetch("/api/v1/simpanan/mutasi/setoran/tabungan", {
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
    title="Setor Tabungan"
    :description="`Untuk ${memberName}`"
    :dismissible="!isLoading"
    :close="isLoading ? false : { onClick: () => emit('close') }"
  >
    <template #body>
      <UForm
        :id="formId"
        :schema="setoranTabunganSchema"
        :state="state"
        :disabled="isLoading"
        class="space-y-5"
        @submit="onSubmit"
      >
        <UFormField label="Nominal setoran" name="nilaiTransaksi" required>
          <InputRupiah v-model="state.nilaiTransaksi" />
        </UFormField>
        <UFormField label="Metode pembayaran" name="metodePembayaran" required>
          <USelectMenu
            v-model="state.metodePembayaran"
            :items="paymentMethodOptions"
            value-key="value"
            placeholder="Pilih metode pembayaran"
            :search-input="false"
            class="w-full"
          />
        </UFormField>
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
