<script setup lang="ts">
import type { SaldoSimpanan } from "../model";
import { useApi } from "~/composables/fetch";
import { formatRupiah } from "~/utils/format";
import { getSaldoSimpananKey } from "../data";

const { userId } = defineProps<{ userId: number }>();

const { data, status, error, refresh } = useApi<SaldoSimpanan>("/api/v1/simpanan/saldo", {
  key: computed(() => getSaldoSimpananKey(userId)),
  query: computed(() => ({ userId })),
});

const cards = computed(() => [
  {
    label: "Saldo Tabungan",
    value: data.value ? formatRupiah(data.value.saldoTabungan) : "—",
    icon: "i-tabler-wallet",
  },
  {
    label: "Jumlah Saham",
    value: data.value ? `${data.value.jumlahSaham.toLocaleString("id-ID")} lembar` : "—",
    icon: "i-tabler-chart-candle",
  },
]);
</script>

<template>
  <UAlert
    v-if="error"
    role="alert"
    title="Saldo Belum Dapat Dimuat"
    description="Pastikan pengguna sudah menjadi anggota, lalu coba muat kembali."
    color="error"
    variant="subtle"
    :actions="[
      { label: 'Coba lagi', color: 'error', variant: 'outline', onClick: () => refresh() },
    ]"
  />
  <div v-else class="grid gap-4 sm:grid-cols-2">
    <UCard v-for="item in cards" :key="item.label">
      <div class="flex items-center gap-2 text-muted">
        <UIcon :name="item.icon" aria-hidden="true" class="size-5" />
        <p class="text-sm">
          {{ item.label }}
        </p>
      </div>
      <USkeleton v-if="status === 'pending'" class="mt-3 h-7 w-32" />
      <p v-else class="mt-3 text-xl font-semibold text-highlighted tabular-nums">
        {{ item.value }}
      </p>
    </UCard>
  </div>
</template>
