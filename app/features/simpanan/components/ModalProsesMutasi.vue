<script setup lang="ts">
import type { MutasiSimpanan } from "../model";
import ModalProsesPengajuan from "~/components/modal/ModalProsesPengajuan.vue";
import { apiFetch } from "~/composables/fetch";
import { extractErrorMessage, useToastError, useToastSuccess } from "~/composables/toast";
import { formatRupiah } from "~/utils/format";

const props = defineProps<{
  mutasi: MutasiSimpanan;
  action: "approve" | "reject" | "cancel";
  refresh: () => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();
const isLoading = ref(false);
const labels = {
  approve: {
    title: "Setujui Pengajuan",
    button: "Setujui",
    success: "Pengajuan Berhasil Disetujui",
    description: "Simpanan anggota telah diperbarui.",
    color: "primary",
  },
  reject: {
    title: "Tolak Pengajuan",
    button: "Tolak",
    success: "Pengajuan Berhasil Ditolak",
    description: "Pengajuan tidak dilanjutkan.",
    color: "error",
  },
  cancel: {
    title: "Batalkan Pengajuan",
    button: "Batalkan Pengajuan",
    success: "Pengajuan Berhasil Dibatalkan",
    description: "Pengajuan telah dihapus dari daftar.",
    color: "warning",
  },
} as const;
const canProcess = computed(() => props.mutasi.statusApproved === "pending");

async function onConfirm(alasanPenolakan?: string) {
  if (isLoading.value || !canProcess.value) return;
  if (props.action === "reject" && !alasanPenolakan?.trim()) return;
  isLoading.value = true;
  try {
    await apiFetch(
      props.action === "cancel"
        ? "/api/v1/simpanan/mutasi"
        : `/api/v1/simpanan/mutasi/${props.mutasi.id}/${props.action}`,
      {
        method: props.action === "cancel" ? "DELETE" : "PATCH",
        body:
          props.action === "cancel"
            ? { ids: [props.mutasi.id] }
            : props.action === "reject"
              ? { alasanPenolakan }
              : undefined,
      },
    );
  } catch (error) {
    useToastError(
      "Gagal Memproses Pengajuan",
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
    :description="mutasi.kodeTransaksi"
    :confirm-label="labels[action].button"
    :confirm-color="labels[action].color"
    form-id="form-reject-simpanan"
    :is-reject="action === 'reject'"
    :loading="isLoading"
    :can-process="canProcess"
    reject-placeholder="Tuliskan alasan penolakan"
    @close="emit('close')"
    @confirm="onConfirm"
  >
    <dl class="space-y-4">
      <div>
        <dt class="text-sm text-muted">Anggota</dt>
        <dd class="font-medium">
          {{ mutasi.memberName }}
        </dd>
      </div>
      <div>
        <dt class="text-sm text-muted">Transaksi</dt>
        <dd class="capitalize">{{ mutasi.jenisTransaksi }} {{ mutasi.jenisSimpanan }}</dd>
      </div>
      <div>
        <dt class="text-sm text-muted">Nominal</dt>
        <dd class="font-semibold">
          {{ formatRupiah(mutasi.nilaiTransaksi) }}
        </dd>
      </div>
      <div>
        <dt class="text-sm text-muted">Diinput Oleh</dt>
        <dd>{{ mutasi.creatorName }}</dd>
      </div>
    </dl>
  </ModalProsesPengajuan>
</template>
