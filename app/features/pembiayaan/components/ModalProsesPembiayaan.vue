<script setup lang="ts">
import type { Pembiayaan, PembiayaanAction } from "../model";
import ModalProsesPengajuan from "~/components/modal/ModalProsesPengajuan.vue";
import { apiFetch } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { extractErrorMessage } from "~/utils/error";
import { formatRupiah } from "~/utils/format";
import { canProcessPembiayaan } from "../model";

const { pembiayaan, action, refresh } = defineProps<{
  pembiayaan: Pembiayaan;
  action: PembiayaanAction;
  refresh: (userId?: number) => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();

const isLoading = shallowRef(false);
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
const canProcess = computed(() => canProcessPembiayaan(pembiayaan, action));

async function onConfirm(alasanPenolakan?: string) {
  if (isLoading.value || !canProcess.value || (action === "reject" && !alasanPenolakan?.trim()))
    return;
  isLoading.value = true;
  try {
    await apiFetch(
      action === "cancel" ? "/api/v1/pembiayaan" : `/api/v1/pembiayaan/${pembiayaan.id}/${action}`,
      {
        method: action === "cancel" ? "DELETE" : "PATCH",
        retry: 0,
        body:
          action === "cancel"
            ? { ids: [pembiayaan.id] }
            : action === "reject"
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
  useToastSuccess(labels[action].success, labels[action].description);
  emit("close");
  runSafeRefresh(() => refresh(pembiayaan.userId));
}
</script>

<template>
  <ModalProsesPengajuan
    :title="labels[action].title"
    :description="pembiayaan.kodeTransaksi"
    :confirm-label="labels[action].button"
    :confirm-color="labels[action].color"
    :is-reject="action === 'reject'"
    :loading="isLoading"
    :can-process="canProcess"
    reject-placeholder="Tuliskan alasan penolakan"
    @close="emit('close')"
    @confirm="onConfirm"
  >
    <dl class="grid gap-3 text-sm sm:grid-cols-2">
      <div class="sm:col-span-2">
        <dt class="text-muted">Anggota</dt>
        <dd class="font-medium text-highlighted">{{ pembiayaan.memberName }}</dd>
      </div>
      <div>
        <dt class="text-muted">Pokok</dt>
        <dd class="font-medium tabular-nums">{{ formatRupiah(pembiayaan.jumlahPokok) }}</dd>
      </div>
      <div>
        <dt class="text-muted">Margin</dt>
        <dd class="font-medium tabular-nums">
          {{ formatRupiah(pembiayaan.jumlahMargin) }} ({{
            pembiayaan.persenMarginTahun.toLocaleString("id-ID")
          }}% / tahun)
        </dd>
      </div>
      <div v-if="action === 'transfer'" class="sm:col-span-2">
        <dt class="text-muted">Dana Wakalah</dt>
        <dd class="text-base font-semibold tabular-nums">
          {{ formatRupiah(pembiayaan.jumlahPokok) }}
        </dd>
      </div>
      <div class="sm:col-span-2">
        <dt class="text-muted">Total Pokok + Margin</dt>
        <dd class="text-base font-semibold tabular-nums">
          {{ formatRupiah(pembiayaan.totalPembiayaan) }}
        </dd>
      </div>
      <div>
        <dt class="text-muted">Tenor & Pencairan</dt>
        <dd class="tabular-nums">
          {{ pembiayaan.jangkaWaktuBulan }} bulan · {{ pembiayaan.metodePembayaran }}
        </dd>
      </div>
      <div>
        <dt class="text-muted">Biaya Akad Terpisah</dt>
        <dd class="tabular-nums">{{ formatRupiah(pembiayaan.biayaAkad) }}</dd>
      </div>
      <div class="sm:col-span-2">
        <dt class="text-muted">Tujuan</dt>
        <dd class="whitespace-pre-wrap wrap-break-word">{{ pembiayaan.tujuan }}</dd>
      </div>
    </dl>
  </ModalProsesPengajuan>
</template>
