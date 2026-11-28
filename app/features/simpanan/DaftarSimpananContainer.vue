<script setup lang="ts">
import DaftarMutasiSimpanan from "./components/DaftarMutasiSimpanan.vue";
</script>

<template>
  <div class="min-w-0 space-y-6">
    <div>
      <h2 class="text-2xl font-semibold text-highlighted">Daftar Simpanan</h2>
      <p class="mt-1 text-sm text-muted">
        Lihat riwayat simpanan anggota dalam cakupan akses Anda dan rincian penginputnya.
      </p>
    </div>
    <DaftarMutasiSimpanan scope="members" />
  </div>
</template>
