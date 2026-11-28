<script setup lang="ts">
import type { MonitoringPembiayaan } from "./model";
import DataTable from "~/components/table/DataTable.vue";
import { useApi } from "~/composables/fetch";
import { MONITORING_PEMBIAYAAN_KEY, monitoringPembiayaanColumns } from "./model";

const { data, status, error, refresh } = useApi<{ data: MonitoringPembiayaan[] }>(
  "/api/v1/pembiayaan/monitoring",
  { key: MONITORING_PEMBIAYAAN_KEY },
);
</script>

<template>
  <div class="min-w-0 space-y-6">
    <h2 class="text-2xl font-semibold text-highlighted">Monitoring Pembiayaan</h2>
    <UCard class="min-w-0">
      <UAlert
        v-if="error"
        role="alert"
        title="Gagal Memuat Monitoring Pembiayaan"
        color="error"
        variant="subtle"
        :actions="[{ label: 'Coba lagi', color: 'error', onClick: () => refresh() }]"
      />
      <DataTable
        v-else
        :data="data?.data ?? []"
        :columns="monitoringPembiayaanColumns"
        :loading="status === 'pending'"
        enumerate
      >
        <template #tujuan-cell="{ row }">
          <p class="max-w-xs whitespace-normal wrap-break-word">
            {{ row.original.tujuan }}
          </p>
        </template>
        <template #empty>
          <p class="py-8 text-center text-muted">Belum ada pembiayaan approved.</p>
        </template>
      </DataTable>
    </UCard>
  </div>
</template>
