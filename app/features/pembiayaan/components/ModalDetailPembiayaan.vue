<script setup lang="ts">
import type { Pembiayaan } from "../model";
import AlasanPenolakan from "~/components/modal/AlasanPenolakan.vue";
import { statusMutasiLabels } from "~/features/simpanan/model";
import { formatDate, formatTimestamp } from "~/utils/date";
import { formatRupiah } from "~/utils/format";
import { statusTransferLabels } from "../model";

const { pembiayaan } = defineProps<{ pembiayaan: Pembiayaan }>();
const emit = defineEmits<{ close: [] }>();

const details = computed(() => [
  { label: "Anggota", value: pembiayaan.memberName },
  {
    label: "Tanggal Pengajuan",
    value: formatDate(pembiayaan.tanggalPengajuan),
    datetime: pembiayaan.tanggalPengajuan,
    tabular: true,
  },
  { label: "Dana Wakalah", value: statusTransferLabels[pembiayaan.statusTransfer].label },
  { label: "Status Akad", value: statusMutasiLabels[pembiayaan.statusApproved].label },
  {
    label: "Tanggal Transfer Wakalah",
    value: pembiayaan.tanggalTransfer ? formatDate(pembiayaan.tanggalTransfer) : "—",
    datetime: pembiayaan.tanggalTransfer ?? undefined,
    tabular: true,
  },
  {
    label: "Tanggal Akad Pembiayaan",
    value: pembiayaan.tanggalPembiayaan ? formatDate(pembiayaan.tanggalPembiayaan) : "—",
    datetime: pembiayaan.tanggalPembiayaan ?? undefined,
    tabular: true,
  },
  { label: "Jumlah Pokok", value: formatRupiah(pembiayaan.jumlahPokok), tabular: true },
  { label: "Jangka Waktu", value: `${pembiayaan.jangkaWaktuBulan} bulan`, tabular: true },
  {
    label: "Margin per Tahun",
    value: `${pembiayaan.persenMarginTahun.toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`,
    tabular: true,
  },
  { label: "Jumlah Margin", value: formatRupiah(pembiayaan.jumlahMargin), tabular: true },
  {
    label: "Total Pokok + Margin",
    value: formatRupiah(pembiayaan.totalPembiayaan),
    tabular: true,
  },
  { label: "Biaya Akad (Terpisah)", value: formatRupiah(pembiayaan.biayaAkad), tabular: true },
  { label: "Metode Pencairan", value: pembiayaan.metodePembayaran },
  { label: "Diajukan Oleh", value: pembiayaan.creatorName },
  { label: "Diproses Oleh", value: pembiayaan.approverName || "—" },
  {
    label: "Waktu Pengajuan",
    value: formatTimestamp(pembiayaan.createdAt),
    datetime: pembiayaan.createdAt,
    tabular: true,
  },
  {
    label: "Waktu Pencatatan Transfer",
    value: pembiayaan.transferredAt ? formatTimestamp(pembiayaan.transferredAt) : "—",
    datetime: pembiayaan.transferredAt ?? undefined,
    tabular: true,
  },
  {
    label: "Waktu Diproses",
    value: pembiayaan.approvedAt ? formatTimestamp(pembiayaan.approvedAt) : "—",
    datetime: pembiayaan.approvedAt ?? undefined,
    tabular: true,
  },
]);
</script>

<template>
  <UModal
    title="Detail Pembiayaan"
    :description="pembiayaan.kodeTransaksi"
    :ui="{ content: 'sm:max-w-2xl' }"
    :close="{ onClick: () => emit('close') }"
  >
    <template #body>
      <div class="space-y-5">
        <dl class="grid gap-4 sm:grid-cols-2">
          <div v-for="detail in details" :key="detail.label">
            <dt class="text-sm text-muted">{{ detail.label }}</dt>
            <dd class="font-medium" :class="{ 'tabular-nums': detail.tabular }">
              <time v-if="detail.datetime" :datetime="detail.datetime">{{ detail.value }}</time>
              <template v-else>{{ detail.value }}</template>
            </dd>
          </div>
          <div class="sm:col-span-2">
            <dt class="text-sm text-muted">Tujuan Pembiayaan</dt>
            <dd class="whitespace-pre-wrap wrap-break-word">{{ pembiayaan.tujuan }}</dd>
          </div>
        </dl>
        <AlasanPenolakan
          v-if="pembiayaan.statusApproved === 'rejected'"
          :reason="pembiayaan.alasanPenolakan || '—'"
        />
      </div>
    </template>
    <template #footer>
      <div class="flex w-full justify-end">
        <UButton color="neutral" variant="ghost" @click="emit('close')">Tutup</UButton>
      </div>
    </template>
  </UModal>
</template>
