<script setup lang="ts">
import type { Angsuran, AngsuranAction } from "../model";
import ModalProsesPengajuan from "~/components/modal/ModalProsesPengajuan.vue";
import { apiFetch } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { extractErrorMessage } from "~/utils/error";
import { formatRupiah } from "~/utils/format";

const { angsuran, action, refresh } = defineProps<{
  angsuran: Angsuran;
  action: AngsuranAction;
  refresh: (userId: number) => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();

const isLoading = shallowRef(false);
const stale = shallowRef(false);
const labels = {
  approve: {
    title: "Setujui Angsuran",
    button: "Setujui",
    success: "Angsuran disetujui.",
    color: "primary",
  },
  reject: {
    title: "Tolak Angsuran",
    button: "Tolak",
    success: "Angsuran ditolak.",
    color: "error",
  },
  cancel: {
    title: "Batalkan Angsuran",
    button: "Batalkan Pengajuan",
    success: "Pengajuan dibatalkan.",
    color: "warning",
  },
} as const;
const canProcess = computed(() => !stale.value && angsuran.statusApproved === "pending");

async function onConfirm(alasanPenolakan?: string) {
  if (isLoading.value || !canProcess.value || (action === "reject" && !alasanPenolakan?.trim()))
    return;
  isLoading.value = true;
  try {
    await apiFetch(
      action === "cancel" ? "/api/v1/angsuran" : `/api/v1/angsuran/${angsuran.id}/${action}`,
      {
        method: action === "cancel" ? "DELETE" : "PATCH",
        retry: 0,
        body:
          action === "cancel"
            ? { ids: [angsuran.id] }
            : action === "reject"
              ? { alasanPenolakan }
              : undefined,
      },
    );
  } catch (error) {
    useToastError(
      "Gagal Memproses Angsuran",
      extractErrorMessage(error, "Angsuran gagal diproses. Silakan coba lagi."),
    );
    if (
      error &&
      typeof error === "object" &&
      "statusCode" in error &&
      [404, 409].includes(Number(error.statusCode))
    )
      stale.value = true;
    await Promise.allSettled([refresh(angsuran.userId)]);
    isLoading.value = false;
    return;
  }
  useToastSuccess(
    labels[action].success,
    action === "approve" ? "Pembayaran dan jurnal telah dicatat." : "",
  );
  emit("close");
  runSafeRefresh(() => refresh(angsuran.userId));
}
</script>

<template>
  <ModalProsesPengajuan
    :title="labels[action].title"
    :description="angsuran.kodeTransaksi"
    :confirm-label="labels[action].button"
    :confirm-color="labels[action].color"
    :is-reject="action === 'reject'"
    :loading="isLoading"
    :can-process="canProcess"
    :stale="stale"
    @close="emit('close')"
    @confirm="onConfirm"
  >
    <div class="space-y-2">
      <p class="font-medium">{{ angsuran.memberName }}</p>
      <p class="text-sm text-muted">
        {{ angsuran.kodePembiayaan }} · {{ angsuran.metodePembayaran }}
      </p>
      <p class="text-lg font-semibold tabular-nums">
        {{ formatRupiah(angsuran.jumlahPembayaran) }}
      </p>
    </div>
  </ModalProsesPengajuan>
</template>
