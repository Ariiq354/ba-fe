<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { PengajuanPembiayaan } from "../model";
import InputRupiah from "~/components/input/InputRupiah.vue";
import { apiFetch } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { useAnggotaOptions, useCurrentActor } from "~/composables/useActorAnggota";
import { getAnggotaOptions, paymentMethodOptions } from "~/features/simpanan/model";
import { can, hasRole } from "~/utils/auth";
import { extractErrorMessage } from "~/utils/error";
import { formatRupiah } from "~/utils/format";
import { MAX_INT32 } from "~/utils/validation";
import { getPembiayaanSchema } from "../model";
import { useSimulasiMargin } from "../useSimulasiMargin";

const { refresh } = defineProps<{ refresh: (userId?: number) => Promise<void> }>();
const emit = defineEmits<{ close: [] }>();

const formId = useId();
const { actorId, actorRole } = useCurrentActor();
const isAdmin = computed(() => hasRole(actorRole.value, "admin"));
const canDelegate = computed(() => can(actorRole.value, "pembiayaan", "delegate"));
const canOverride = computed(() => can(actorRole.value, "approvalPembiayaan", "manage"));

const isLoading = shallowRef(false);
const overrideMargin = shallowRef(false);
const customMarginActive = computed(() => canOverride.value && overrideMargin.value);

const state = reactive({
  userId: actorId.value as number | undefined,
  jumlahPokok: undefined as number | undefined,
  jangkaWaktuBulan: undefined as number | undefined,
  tujuan: "",
  metodePembayaran: "Transfer" as PengajuanPembiayaan["metodePembayaran"],
  persenMarginTahun: undefined as number | undefined,
});

const {
  data: members,
  status: membersStatus,
  error: membersError,
  refresh: refreshMembers,
} = useAnggotaOptions();

const memberOptions = computed(() =>
  getAnggotaOptions(members.value?.data ?? []).map((option) =>
    option.value === actorId.value ? { ...option, label: `${option.label} (Saya)` } : option,
  ),
);

const hasEligibleMember = computed(() =>
  canDelegate.value
    ? memberOptions.value.some((member) => !member.disabled)
    : actorId.value !== undefined &&
      memberOptions.value.some((member) => member.value === actorId.value && !member.disabled),
);

watch(
  [actorId, canDelegate],
  ([id, delegatable]) => {
    if (id === undefined) return;
    if (!delegatable || state.userId === undefined) {
      state.userId = id;
    }
  },
  { immediate: true },
);

const {
  result: simulasiMargin,
  loading: simulasiLoading,
  error: simulasiError,
  retry: retrySimulasi,
} = useSimulasiMargin(() => ({
  jumlahPokok: state.jumlahPokok,
  jangkaWaktuBulan: state.jangkaWaktuBulan,
  persenMarginTahun: state.persenMarginTahun,
  customMarginActive: customMarginActive.value,
}));

function onOverrideMarginChange(active: boolean) {
  state.persenMarginTahun =
    canOverride.value && active
      ? (state.persenMarginTahun ?? simulasiMargin.value?.persenMarginTahun)
      : undefined;
}

watch(canOverride, (allowed) => {
  if (!allowed) {
    overrideMargin.value = false;
    state.persenMarginTahun = undefined;
  }
});

const persenMargin = computed({
  get: () =>
    customMarginActive.value ? state.persenMarginTahun : simulasiMargin.value?.persenMarginTahun,
  set: (value: number | undefined) => {
    if (customMarginActive.value) state.persenMarginTahun = value;
  },
});

const schema = computed(() => getPembiayaanSchema(customMarginActive.value));

const simulasiStatusText = computed(() => {
  if (simulasiLoading.value) return "Menghitung simulasi margin...";
  if (simulasiMargin.value?.jumlahMargin !== undefined) {
    return `Simulasi margin ${simulasiMargin.value.persenMarginTahun ?? 0}% per tahun, jumlah margin ${formatRupiah(simulasiMargin.value.jumlahMargin)}.`;
  }
  return "";
});

const ready = computed(
  () =>
    membersStatus.value === "success" &&
    state.userId !== undefined &&
    memberOptions.value.some((member) => member.value === state.userId && !member.disabled) &&
    (!overrideMargin.value || (canOverride.value && state.persenMarginTahun !== undefined)),
);

async function onSubmit(event: FormSubmitEvent<PengajuanPembiayaan>) {
  if (isLoading.value || !ready.value) return;
  if (!canDelegate.value && event.data.userId !== actorId.value) return;
  const recordsTransfer = isAdmin.value;
  isLoading.value = true;
  try {
    await apiFetch("/api/v1/pembiayaan", {
      method: "POST",
      retry: 0,
      body: {
        ...event.data,
        persenMarginTahun: customMarginActive.value ? event.data.persenMarginTahun : undefined,
      },
    });
  } catch (error) {
    useToastError(
      "Gagal Mengajukan Pembiayaan",
      extractErrorMessage(error, "Pengajuan gagal disimpan. Silakan coba lagi."),
    );
    isLoading.value = false;
    return;
  }
  useToastSuccess(
    "Pembiayaan Berhasil Diajukan",
    recordsTransfer
      ? "Dana wakalah dan jurnal telah dicatat. Pengajuan menunggu persetujuan akad."
      : "Pengajuan menunggu penyaluran dana wakalah oleh admin, lalu persetujuan akad.",
  );
  emit("close");
  runSafeRefresh(() => refresh(event.data.userId));
}
</script>

<template>
  <UModal
    title="Ajukan Pembiayaan"
    :description="
      isAdmin
        ? 'Input pembiayaan sekaligus mencatat penyaluran dana wakalah.'
        : 'Ajukan pembiayaan untuk penyaluran dana wakalah dan persetujuan akad oleh admin.'
    "
    :ui="{ content: 'sm:max-w-2xl' }"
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
        <UFormField v-if="canDelegate" label="Anggota" name="userId" required>
          <USelectMenu
            v-model="state.userId"
            :items="memberOptions"
            value-key="value"
            placeholder="Pilih anggota"
            :loading="membersStatus === 'pending'"
            :disabled="membersStatus !== 'success' || isLoading"
            class="w-full"
          />
        </UFormField>
        <UAlert
          v-if="membersError"
          role="alert"
          title="Gagal Memuat Anggota"
          color="error"
          variant="subtle"
          :actions="[{ label: 'Coba lagi', color: 'error', onClick: () => refreshMembers() }]"
        />
        <UAlert
          v-else-if="membersStatus === 'success' && !hasEligibleMember"
          title="Anggota Belum Tersedia"
          description="Pengajuan pembiayaan memerlukan nomor anggota yang valid."
          color="info"
          variant="subtle"
        />
        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField label="Jumlah Pokok" name="jumlahPokok" required>
            <InputRupiah v-model="state.jumlahPokok" />
          </UFormField>
          <UFormField label="Jangka Waktu (Bulan)" name="jangkaWaktuBulan" required>
            <UInputNumber
              v-model="state.jangkaWaktuBulan"
              :min="1"
              :max="MAX_INT32"
              :step="1"
              placeholder="Jumlah bulan"
              disable-wheel-change
              class="w-full"
            />
          </UFormField>
        </div>
        <USwitch
          v-if="canOverride"
          v-model="overrideMargin"
          label="Gunakan margin khusus (admin)"
          :disabled="isLoading"
          @update:model-value="onOverrideMarginChange"
        />
        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField
            label="Margin per Tahun (%)"
            name="persenMarginTahun"
            :required="customMarginActive"
          >
            <div class="relative">
              <UInputNumber
                v-model="persenMargin"
                :disabled="!customMarginActive || isLoading"
                :aria-busy="simulasiLoading"
                :min="0"
                :max="99_999"
                :step="1"
                :increment="false"
                :decrement="false"
                :format-options="{ maximumFractionDigits: 0 }"
                :ui="{ base: simulasiLoading ? 'pe-9' : undefined }"
                locale="id-ID"
                placeholder="—"
                disable-wheel-change
                class="w-full"
              />
              <UIcon
                v-if="simulasiLoading"
                name="i-tabler-loader-2"
                class="pointer-events-none absolute inset-e-3 top-1/2 size-4 -translate-y-1/2 animate-spin motion-reduce:animate-none text-muted"
                aria-hidden="true"
              />
            </div>
          </UFormField>
          <UFormField label="Jumlah Margin (Rp)">
            <div class="relative">
              <UInputNumber
                :model-value="simulasiMargin?.jumlahMargin"
                :aria-busy="simulasiLoading"
                :increment="false"
                :decrement="false"
                :format-options="{ style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }"
                :ui="{ base: simulasiLoading ? 'pe-9' : undefined }"
                locale="id-ID"
                placeholder="—"
                disabled
                class="w-full"
              />
              <UIcon
                v-if="simulasiLoading"
                name="i-tabler-loader-2"
                class="pointer-events-none absolute inset-e-3 top-1/2 size-4 -translate-y-1/2 animate-spin motion-reduce:animate-none text-muted"
                aria-hidden="true"
              />
            </div>
          </UFormField>
        </div>
        <p class="sr-only" aria-live="polite">{{ simulasiStatusText }}</p>
        <UAlert
          v-if="simulasiError"
          role="alert"
          title="Gagal Menghitung Margin"
          :description="simulasiError"
          color="error"
          variant="subtle"
          :actions="[{ label: 'Coba lagi', color: 'error', onClick: retrySimulasi }]"
        />
        <UFormField label="Metode Pencairan" name="metodePembayaran" required>
          <USelect v-model="state.metodePembayaran" :items="paymentMethodOptions" class="w-full" />
        </UFormField>
        <UFormField label="Tujuan Pembiayaan" name="tujuan" required>
          <UTextarea
            v-model="state.tujuan"
            placeholder="Jelaskan tujuan penggunaan pembiayaan"
            class="w-full"
          />
        </UFormField>
      </UForm>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" :disabled="isLoading" @click="emit('close')">
          Batal
        </UButton>
        <UButton
          type="submit"
          :form="formId"
          icon="i-tabler-send"
          :loading="isLoading"
          :disabled="!ready"
        >
          {{ isAdmin ? "Simpan & Catat Wakalah" : "Ajukan" }}
        </UButton>
      </div>
    </template>
  </UModal>
</template>
