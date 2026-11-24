<script setup lang="ts">
import type { Pemindahbukuan } from "../model";
import ModalProsesPengajuan from "~/components/modal/ModalProsesPengajuan.vue";
import { apiFetch } from "~/composables/fetch";
import { extractErrorMessage, useToastError, useToastSuccess } from "~/composables/toast";
import { formatRupiah } from "~/utils/format";
import {
  formatPemindahbukuanValue,
  getPemindahbukuanDestination,
  getPemindahbukuanNominalLabel,
  tipePemindahbukuanLabels,
} from "../model";

const props = defineProps<{
  transfer: Pemindahbukuan;
  action: "approve" | "reject" | "cancel";
  refresh: (userIds: number[]) => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();
const isLoading = ref(false);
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
const canProcess = computed(() => props.transfer.statusApproved === "pending");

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
        ? "/api/v1/pemindahbukuan"
        : `/api/v1/pemindahbukuan/${props.transfer.id}/${props.action}`,
      {
        method: props.action === "cancel" ? "DELETE" : "PATCH",
        body:
          props.action === "cancel"
            ? { ids: [props.transfer.id] }
            : props.action === "reject"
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
    labels[props.action].success,
    props.action === "approve" && props.transfer.tipePemindahbukuan === "pembelian_kembali_saham"
      ? "Pembelian kembali saham telah dicatat."
      : labels[props.action].description,
  );
  emit("close");
  await props.refresh(
    [props.transfer.idUserSumber, props.transfer.idUserTujuan].filter(
      (id): id is number => id != null,
    ),
  );
}
</script>

<template>
  <ModalProsesPengajuan
    :title="labels[action].title"
    :description="transfer.kodeTransaksi"
    :confirm-label="labels[action].button"
    :confirm-color="labels[action].color"
    form-id="form-reject-pemindahbukuan"
    :is-reject="action === 'reject'"
    :loading="isLoading"
    :can-process="canProcess"
    reject-placeholder="Tuliskan alasan penolakan"
    @close="emit('close')"
    @confirm="onConfirm"
  >
    <div class="space-y-2">
      <p class="font-medium">
        {{ transfer.sourceMemberName }} → {{ getPemindahbukuanDestination(transfer) }}
      </p>
      <p class="text-sm text-muted">
        {{ tipePemindahbukuanLabels[transfer.tipePemindahbukuan] }}
      </p>
      <p class="text-lg font-semibold">
        {{ formatPemindahbukuanValue(transfer) }}
      </p>
      <p v-if="transfer.tipePemindahbukuan !== 'tabungan_ke_tabungan'" class="text-sm text-muted">
        {{ getPemindahbukuanNominalLabel(transfer.tipePemindahbukuan) }}:
        {{ formatRupiah(transfer.nominal) }}
      </p>
    </div>
  </ModalProsesPengajuan>
</template>
