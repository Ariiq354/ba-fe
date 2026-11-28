<script setup lang="ts">
import type { Pemindahbukuan } from "../model";
import ModalProsesPengajuan from "~/components/modal/ModalProsesPengajuan.vue";
import { apiFetch } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { extractErrorMessage } from "~/utils/error";
import { formatRupiah } from "~/utils/format";
import {
  formatPemindahbukuanValue,
  getPemindahbukuanDestination,
  getPemindahbukuanNominalLabel,
  tipePemindahbukuanLabels,
} from "../model";

const { transfer, action, refresh } = defineProps<{
  transfer: Pemindahbukuan;
  action: "approve" | "reject" | "cancel";
  refresh: (userIds: number[]) => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();

const isLoading = shallowRef(false);
const labels = {
  approve: {
    title: "Setujui Pemindahbukuan",
    button: "Setujui",
    success: "Pemindahbukuan Berhasil Disetujui",
    description: "Saldo atau saham telah dipindahkan.",
    color: "primary",
  },
  reject: {
    title: "Tolak Pemindahbukuan",
    button: "Tolak",
    success: "Pemindahbukuan Berhasil Ditolak",
    description: "Pemindahbukuan tidak dilanjutkan.",
    color: "error",
  },
  cancel: {
    title: "Batalkan Pemindahbukuan",
    button: "Batalkan Pengajuan",
    success: "Pemindahbukuan Berhasil Dibatalkan",
    description: "Pengajuan telah dihapus dari daftar.",
    color: "warning",
  },
} as const;
const canProcess = computed(() => transfer.statusApproved === "pending");

async function onConfirm(alasanPenolakan?: string) {
  if (isLoading.value || !canProcess.value || (action === "reject" && !alasanPenolakan?.trim()))
    return;
  isLoading.value = true;
  try {
    await apiFetch(
      action === "cancel"
        ? "/api/v1/pemindahbukuan"
        : `/api/v1/pemindahbukuan/${transfer.id}/${action}`,
      {
        method: action === "cancel" ? "DELETE" : "PATCH",
        body:
          action === "cancel"
            ? { ids: [transfer.id] }
            : action === "reject"
              ? { alasanPenolakan }
              : undefined,
      },
    );
  } catch (error) {
    useToastError(
      "Gagal Memproses Pemindahbukuan",
      extractErrorMessage(error, "Pengajuan gagal diproses. Silakan coba lagi."),
    );
    isLoading.value = false;
    return;
  }
  useToastSuccess(
    labels[action].success,
    action === "approve" && transfer.tipePemindahbukuan === "pembelian_kembali_saham"
      ? "Pembelian kembali saham telah dicatat."
      : labels[action].description,
  );
  emit("close");
  const affectedUserIds = [transfer.idUserSumber, transfer.idUserTujuan].filter(
    (id): id is number => id != null,
  );
  runSafeRefresh(() => refresh(affectedUserIds));
}
</script>

<template>
  <ModalProsesPengajuan
    :title="labels[action].title"
    :description="transfer.kodeTransaksi"
    :confirm-label="labels[action].button"
    :confirm-color="labels[action].color"
    :is-reject="action === 'reject'"
    :loading="isLoading"
    :can-process="canProcess"
    reject-placeholder="Tuliskan alasan penolakan"
    @close="emit('close')"
    @confirm="onConfirm"
  >
    <dl class="space-y-3 text-sm">
      <div>
        <dt class="text-muted">Sumber → Tujuan</dt>
        <dd class="font-medium text-highlighted">
          {{ transfer.sourceMemberName }} → {{ getPemindahbukuanDestination(transfer) }}
        </dd>
      </div>
      <div>
        <dt class="text-muted">Jenis Pemindahbukuan</dt>
        <dd>{{ tipePemindahbukuanLabels[transfer.tipePemindahbukuan] }}</dd>
      </div>
      <div>
        <dt class="text-muted">Nilai</dt>
        <dd class="text-base font-semibold tabular-nums">
          {{ formatPemindahbukuanValue(transfer) }}
        </dd>
      </div>
      <div v-if="transfer.tipePemindahbukuan !== 'tabungan_ke_tabungan'">
        <dt class="text-muted">{{ getPemindahbukuanNominalLabel(transfer.tipePemindahbukuan) }}</dt>
        <dd class="tabular-nums">{{ formatRupiah(transfer.nominal) }}</dd>
      </div>
    </dl>
  </ModalProsesPengajuan>
</template>
