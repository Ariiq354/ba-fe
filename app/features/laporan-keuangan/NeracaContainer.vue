<script setup lang="ts">
import type { BagianLaporan, NeracaResponse } from "./model";
import { useApi } from "~/composables/fetch";
import { getJakartaYear } from "~/utils/date";
import { formatRupiah } from "~/utils/format";
import LaporanKeuanganLayout from "./components/LaporanKeuanganLayout.vue";
import TabelLaporanKeuangan from "./components/TabelLaporanKeuangan.vue";
import { bulanLaporan } from "./model";

const tahun = shallowRef(getJakartaYear());
const { data, status, error, refresh } = useApi<NeracaResponse>("/api/v1/jurnal/neraca", {
  key: "laporan-neraca",
  query: { tahun },
});
const bulanTidakBalance = computed(() => {
  if (!data.value || status.value !== "success") return [];
  const { aktivaBulanan, pasivaBulanan } = data.value.ringkasan;
  return bulanLaporan
    .map((bulan, index) => ({
      bulan,
      selisih: (aktivaBulanan[index] ?? 0) - (pasivaBulanan[index] ?? 0),
    }))
    .filter((item) => item.selisih !== 0);
});
const bagian = computed<BagianLaporan[]>(() => {
  if (!data.value) return [];
  const { data: akun, ringkasan } = data.value;
  return [
    {
      label: "Aktiva",
      akun: akun.filter((item) => item.kategori === "aktiva"),
      jumlahBulanan: ringkasan.aktivaBulanan,
      jumlah: ringkasan.totalAktiva,
    },
    {
      label: "Pasiva",
      akun: akun.filter((item) => item.kategori === "pasiva"),
      jumlahBulanan: ringkasan.pasivaBulanan,
      jumlah: ringkasan.totalPasiva,
    },
  ];
});
</script>

<template>
  <LaporanKeuanganLayout v-model:tahun="tahun" title="Neraca" :error="error" @retry="refresh">
    <UAlert
      v-if="bulanTidakBalance.length"
      role="alert"
      title="Neraca Tidak Balance"
      color="warning"
      variant="subtle"
      icon="i-tabler-alert-triangle"
      class="mb-4"
    >
      <template #description>
        <ul class="list-disc space-y-1 ps-4">
          <li v-for="item in bulanTidakBalance" :key="item.bulan">
            Ada tidak balance di bulan {{ item.bulan }} {{ tahun }} dengan jumlah
            <span class="font-medium tabular-nums">{{ formatRupiah(item.selisih) }}</span>.
          </li>
        </ul>
      </template>
    </UAlert>
    <TabelLaporanKeuangan
      title="Neraca"
      :tahun="tahun"
      :bagian="bagian"
      :loading="status === 'pending'"
    />
  </LaporanKeuanganLayout>
</template>
