<script setup lang="ts">
import type { BagianLaporan, LabaRugiResponse, RingkasanLaporan } from "./model";
import { useApi } from "~/composables/fetch";
import { getJakartaYear } from "~/utils/date";
import LaporanKeuanganLayout from "./components/LaporanKeuanganLayout.vue";
import TabelLaporanKeuangan from "./components/TabelLaporanKeuangan.vue";

const tahun = shallowRef(getJakartaYear());
const { data, status, error, refresh } = useApi<LabaRugiResponse>("/api/v1/jurnal/laba-rugi", {
  key: "laporan-laba-rugi",
  query: { tahun },
});
const bagian = computed<BagianLaporan[]>(() => {
  if (!data.value) return [];
  const { data: akun, ringkasan } = data.value;
  return [
    {
      label: "Pendapatan",
      akun: akun.filter((item) => item.kategori === "pendapatan"),
      jumlahBulanan: ringkasan.pendapatanBulanan,
      jumlah: ringkasan.totalPendapatan,
    },
    {
      label: "Biaya",
      akun: akun.filter((item) => item.kategori === "biaya"),
      jumlahBulanan: ringkasan.biayaBulanan,
      jumlah: ringkasan.totalBiaya,
    },
  ];
});
const labaRugi = computed<RingkasanLaporan | undefined>(() => {
  if (!data.value) return undefined;
  const { ringkasan } = data.value;
  return {
    label: "Laba / Rugi",
    jumlahBulanan: ringkasan.labaRugiBulanan,
    jumlah: ringkasan.totalLabaRugi,
  };
});
</script>

<template>
  <LaporanKeuanganLayout v-model:tahun="tahun" title="Laba Rugi" :error="error" @retry="refresh">
    <TabelLaporanKeuangan
      title="Laba Rugi"
      :tahun="tahun"
      :bagian="bagian"
      :ringkasan="labaRugi"
      :loading="status === 'pending'"
    />
  </LaporanKeuanganLayout>
</template>
