<script setup lang="ts">
import type { MonitoringSimpanan } from "./model";
import SelectKelompok from "~/components/select/SelectKelompok.vue";
import DataTable from "~/components/table/DataTable.vue";
import { useApi } from "~/composables/fetch";
import { MONITORING_SIMPANAN_KEY, monitoringSimpananColumns } from "./model";

const idKelompok = shallowRef<number>();
const { data, status, error, refresh } = useApi<{ data: MonitoringSimpanan[] }>(
  "/api/v1/simpanan/monitoring",
  {
    key: MONITORING_SIMPANAN_KEY,
    query: { idKelompok },
  },
);
</script>

<template>
  <div class="min-w-0 space-y-6">
    <h2 class="text-2xl font-semibold text-highlighted">Monitoring Simpanan</h2>
    <div class="flex flex-wrap items-end gap-3">
      <UFormField label="Kelompok" class="w-full sm:max-w-xs">
        <SelectKelompok v-model="idKelompok" class="w-full" />
      </UFormField>
      <UButton
        v-if="idKelompok !== undefined"
        color="neutral"
        variant="outline"
        icon="i-tabler-x"
        @click="idKelompok = undefined"
      >
        Semua Kelompok
      </UButton>
    </div>
    <UCard class="min-w-0">
      <UAlert
        v-if="error"
        role="alert"
        title="Gagal Memuat Monitoring Simpanan"
        color="error"
        variant="subtle"
        :actions="[{ label: 'Coba lagi', color: 'error', onClick: () => refresh() }]"
      />
      <DataTable
        v-else
        :data="data?.data ?? []"
        :columns="monitoringSimpananColumns"
        :loading="status === 'pending'"
        enumerate
      >
        <template #empty>
          <p class="py-8 text-center text-muted">Belum ada data simpanan.</p>
        </template>
      </DataTable>
    </UCard>
  </div>
</template>
