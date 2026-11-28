<script setup lang="ts">
import type { PembiayaanEksternalResponse, StatusPelunasan } from "./model";
import InputSearch from "~/components/input/InputSearch.vue";
import DataTable from "~/components/table/DataTable.vue";
import { openModal } from "~/composables/modal";
import { usePaginatedList } from "~/composables/usePaginatedList";
import { JURNAL_LIST_KEY } from "~/features/jurnal/data";
import ModalTambahPembiayaanEksternal from "./components/ModalTambahPembiayaanEksternal.vue";
import { PEMBIAYAAN_EKSTERNAL_LIST_KEY, PEMBIAYAAN_EKSTERNAL_OPTIONS_KEY } from "./data";
import { pembiayaanEksternalColumns, statusPelunasanLabels, statusPelunasanOptions } from "./model";

const search = shallowRef("");
const statusFilter = shallowRef<"all" | StatusPelunasan>("all");

const { page, data, status, error, total, refreshList } =
  usePaginatedList<PembiayaanEksternalResponse>("/api/v1/pembiayaan-eksternal", {
    key: PEMBIAYAAN_EKSTERNAL_LIST_KEY,
    query: () => ({ search: search.value, statusPelunasan: statusFilter.value }),
    filters: [search, statusFilter],
  });

async function refreshAfterChange() {
  await Promise.all([
    refreshList(),
    refreshNuxtData([PEMBIAYAAN_EKSTERNAL_OPTIONS_KEY, JURNAL_LIST_KEY]),
  ]);
}

function openForm() {
  openModal(ModalTambahPembiayaanEksternal, { refresh: refreshAfterChange });
}
</script>

<template>
  <div class="min-w-0 space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <h2 class="text-2xl font-semibold text-highlighted">Pembiayaan Eksternal</h2>
      <UButton icon="i-tabler-plus" class="justify-center" @click="openForm">
        Tambah Pembiayaan
      </UButton>
    </div>
    <UCard>
      <div class="min-w-0 space-y-4">
        <div class="flex flex-col gap-3 sm:flex-row">
          <InputSearch
            v-model="search"
            placeholder="Cari kode atau tujuan..."
            aria-label="Cari pembiayaan eksternal"
          />
          <USelect
            v-model="statusFilter"
            :items="statusPelunasanOptions"
            aria-label="Filter pelunasan"
            class="w-full sm:w-48"
          />
        </div>
        <UAlert
          v-if="error"
          role="alert"
          title="Gagal Memuat Pembiayaan"
          color="error"
          variant="subtle"
          :actions="[{ label: 'Coba lagi', color: 'error', onClick: refreshList }]"
        />
        <DataTable
          v-else
          v-model:page="page"
          :data="data?.data ?? []"
          :columns="pembiayaanEksternalColumns"
          :loading="status === 'pending'"
          :total="total"
          enumerate
          pagination
        >
          <template #statusPelunasan-cell="{ row }">
            <UBadge
              :color="statusPelunasanLabels[row.original.statusPelunasan].color"
              variant="subtle"
            >
              {{ statusPelunasanLabels[row.original.statusPelunasan].label }}
            </UBadge>
          </template>
          <template #tujuan-cell="{ row }">
            <p class="max-w-xs whitespace-normal wrap-break-word">{{ row.original.tujuan }}</p>
          </template>
          <template #empty>
            <p class="py-8 text-center text-muted">Tidak ada pembiayaan eksternal</p>
          </template>
        </DataTable>
      </div>
    </UCard>
  </div>
</template>
