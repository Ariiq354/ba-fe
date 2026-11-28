<script setup lang="ts">
import type { Angsuran } from "../model";
import AlasanPenolakan from "~/components/modal/AlasanPenolakan.vue";
import { statusMutasiLabels } from "~/features/simpanan/model";
import { formatDate, formatTimestamp } from "~/utils/date";
import { formatRupiah } from "~/utils/format";

const { angsuran } = defineProps<{ angsuran: Angsuran }>();
const emit = defineEmits<{ close: [] }>();

const details = computed(() => [
  { label: "Anggota", value: angsuran.memberName },
  { label: "Pembiayaan", value: angsuran.kodePembiayaan },
  {
    label: "Tanggal",
    value: formatDate(angsuran.tanggalTransaksi),
    datetime: angsuran.tanggalTransaksi,
    tabular: true,
  },
  { label: "Status", value: statusMutasiLabels[angsuran.statusApproved].label },
  {
    label: "Nominal Pembayaran",
    value: formatRupiah(angsuran.jumlahPembayaran),
    tabular: true,
  },
  { label: "Metode Pembayaran", value: angsuran.metodePembayaran },
  { label: "Diajukan Oleh", value: angsuran.creatorName },
  {
    label: "Waktu Pengajuan",
    value: formatTimestamp(angsuran.createdAt),
    datetime: angsuran.createdAt,
    tabular: true,
  },
  { label: "Diproses Oleh", value: angsuran.approverName || "—" },
  {
    label: "Waktu Diproses",
    value: angsuran.approvedAt ? formatTimestamp(angsuran.approvedAt) : "—",
    datetime: angsuran.approvedAt ?? undefined,
    tabular: true,
  },
]);
</script>

<template>
  <UModal
    title="Detail Angsuran"
    :description="angsuran.kodeTransaksi"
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
            <dt class="text-sm text-muted">Keterangan</dt>
            <dd class="whitespace-pre-wrap wrap-break-word">{{ angsuran.keterangan || "—" }}</dd>
          </div>
        </dl>
        <AlasanPenolakan
          v-if="angsuran.statusApproved === 'rejected'"
          :reason="angsuran.alasanPenolakan || '—'"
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
