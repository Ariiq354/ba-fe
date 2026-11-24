<script setup lang="ts">
import type { Pembiayaan, PembiayaanAction } from "../model";
import ModalProsesPengajuan from "~/components/modal/ModalProsesPengajuan.vue";
import { apiFetch } from "~/composables/fetch";
import { extractErrorMessage, useToastError, useToastSuccess } from "~/composables/toast";
import { formatRupiah } from "~/utils/format";
import { canProcessPembiayaan } from "../model";

const props = defineProps<{
  pembiayaan: Pembiayaan;
  action: PembiayaanAction;
  refresh: () => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();
const isLoading = ref(false);
const labels = {
  transfer: {
    title: "Transfer",
    button: "Transfer",
    success: "Dana wakalah berhasil dicatat.",
    description: "Jurnal wakalah telah dibuat. Pengajuan menunggu persetujuan akad.",
    color: "warning",
  },
  approve: {
    title: "Setujui Pembiayaan",
    button: "Setujui",
    success: "Pembiayaan disetujui.",
    description: "Jurnal akad telah dicatat. Pembiayaan sudah dapat diangsur.",
    color: "primary",
  },
  reject: {
    title: "Tolak Pembiayaan",
    button: "Tolak",
    success: "Pembiayaan ditolak.",
    description: "Pengajuan pembiayaan tidak dilanjutkan.",
    color: "error",
  },
  cancel: {
    title: "Batalkan Pembiayaan",
    button: "Batalkan Pengajuan",
    success: "Pengajuan dibatalkan.",
    description: "Pengajuan telah dihapus dari daftar.",
    color: "warning",
  },
} as const;
const canProcess = computed(() => canProcessPembiayaan(props.pembiayaan, props.action));
async function onConfirm(alasanPenolakan?: string) {
  if (
    isLoading.value ||
    !canProcess.value ||
    (props.action === "reject" && !alasanPenolakan?.trim())
  )
    return;
  isLoading.value = true;
  try {
    await apiFetch(
      props.action === "cancel"
        ? "/api/v1/pembiayaan"
        : `/api/v1/pembiayaan/${props.pembiayaan.id}/${props.action}`,
      {
        method: props.action === "cancel" ? "DELETE" : "PATCH",
        retry: 0,
        body:
          props.action === "cancel"
            ? { ids: [props.pembiayaan.id] }
            : props.action === "reject"
              ? { alasanPenolakan }
              : undefined,
      },
    );
  } catch (error) {
    useToastError(
      "Gagal Memproses Pembiayaan",
      extractErrorMessage(error, "Pengajuan gagal diproses. Silakan coba lagi."),
    );
    isLoading.value = false;
    return;
  }
  useToastSuccess(labels[props.action].success, labels[props.action].description);
  emit("close");
  await props.refresh();
}
</script>

<template>
  <ModalProsesPengajuan
    :title="labels[action].title"
    :description="pembiayaan.kodeTransaksi"
    :confirm-label="labels[action].button"
    :confirm-color="labels[action].color"
    form-id="form-reject-pembiayaan"
    :is-reject="action === 'reject'"
    :loading="isLoading"
    :can-process="canProcess"
    reject-placeholder="Tuliskan alasan penolakan"
    @close="emit('close')"
    @confirm="onConfirm"
  >
    <div class="space-y-2">
      <p class="font-medium">{{ pembiayaan.memberName }}</p>
      <p class="text-sm">Pokok: {{ formatRupiah(pembiayaan.jumlahPokok) }}</p>
      <p class="text-sm">
        Margin: {{ formatRupiah(pembiayaan.jumlahMargin) }} ({{
          pembiayaan.persenMarginTahun.toLocaleString("id-ID")
        }}% per tahun)
      </p>
      <p v-if="action === 'transfer'" class="text-lg font-semibold">
        Dana wakalah: {{ formatRupiah(pembiayaan.jumlahPokok) }}
      </p>
      <p class="text-lg font-semibold">
        Total Pokok + Margin: {{ formatRupiah(pembiayaan.totalPembiayaan) }}
      </p>
      <p class="text-sm text-muted">
        {{ pembiayaan.jangkaWaktuBulan }} bulan · {{ pembiayaan.metodePembayaran }}
      </p>
      <p class="text-sm">Biaya akad terpisah: {{ formatRupiah(pembiayaan.biayaAkad) }}</p>
      <p class="text-sm whitespace-pre-wrap wrap-break-word">{{ pembiayaan.tujuan }}</p>
    </div>
  </ModalProsesPengajuan>
</template>
