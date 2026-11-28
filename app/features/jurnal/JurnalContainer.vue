<script setup lang="ts">
import type { JurnalResponse, JurnalSummary } from "./model";
import InputSearch from "~/components/input/InputSearch.vue";
import ModalConfirmDelete from "~/components/modal/ModalConfirmDelete.vue";
import DataTable from "~/components/table/DataTable.vue";
import { openModal } from "~/composables/modal";
import { usePaginatedList } from "~/composables/usePaginatedList";
import ModalDetailJurnal from "./components/ModalDetailJurnal.vue";
import ModalJurnal from "./components/ModalJurnal.vue";
import ModalJurnalTemplate from "./components/ModalJurnalTemplate.vue";
import { JURNAL_LIST_KEY } from "./data";
import { getJurnalSummaries, jurnalColumns } from "./model";

const { mode = "manual" } = defineProps<{ mode?: "manual" | "transaksi" }>();

const search = shallowRef("");

const { page, data, status, error, total, refreshList } = usePaginatedList<JurnalResponse>(
  "/api/v1/jurnal",
  {
    key: JURNAL_LIST_KEY,
    query: () => ({ search: search.value }),
    filters: [search],
  },
);
const journals = computed(() => getJurnalSummaries(data.value?.data ?? []));

function openForm() {
  if (mode === "transaksi") {
    openModal(ModalJurnalTemplate, { refresh: refreshList });
    return;
  }
  openModal(ModalJurnal, { refresh: refreshList });
}

function viewJurnal(jurnal: JurnalSummary) {
  openModal(ModalDetailJurnal, { jurnal });
}

function deleteJurnal(ids: number[]) {
  openModal(ModalConfirmDelete, {
    title: "Hapus Jurnal",
    description: `Apakah Anda yakin ingin menghapus ${ids.length} jurnal beserta seluruh rincian akunnya?`,
    path: "/api/v1/jurnal",
    body: { ids },
    refresh: refreshList,
  });
}

function canDeleteJurnal(jurnal: JurnalSummary) {
  return jurnal.kodeTransaksi.startsWith("TRX");
}
</script>

<template>
  <div class="min-w-0 space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 class="text-2xl font-semibold text-highlighted">
          {{ mode === "transaksi" ? "Input Transaksi" : "Input Manual" }}
        </h2>
        <p class="mt-1 text-sm text-muted">
          Kelola pencatatan transaksi dan rincian debit–kredit setiap jurnal.
        </p>
      </div>
      <UButton icon="i-tabler-plus" class="justify-center" @click="openForm">
        Tambah Jurnal
      </UButton>
    </div>
    <UCard>
      <div class="space-y-4">
        <div class="flex flex-col gap-3 sm:flex-row">
          <InputSearch
            v-model="search"
            placeholder="Cari kode transaksi..."
            aria-label="Cari jurnal"
          />
        </div>
        <UAlert
          v-if="error"
          role="alert"
          title="Gagal Memuat Jurnal"
          description="Data jurnal belum dapat dimuat. Silakan coba lagi."
          color="error"
          variant="subtle"
          icon="i-tabler-alert-circle"
          :actions="[
            { label: 'Coba lagi', color: 'error', variant: 'outline', onClick: refreshList },
          ]"
        />
        <DataTable
          v-else
          v-model:page="page"
          :data="journals"
          :columns="jurnalColumns"
          :loading="status === 'pending'"
          :total="total"
          selectable
          deletable
          :row-deletable="canDeleteJurnal"
          viewable
          enumerate
          pagination
          @view="viewJurnal"
          @delete="deleteJurnal"
        >
          <template #keterangan-cell="{ row }">
            <p class="max-w-xs truncate">
              {{ row.original.keterangan || "—" }}
            </p>
          </template>
          <template #empty>
            <div class="py-8 text-center">
              <UIcon name="i-tabler-receipt-2" class="mb-2 size-8 text-dimmed" aria-hidden="true" />
              <p class="font-medium text-highlighted">
                {{ search ? "Tidak ada jurnal yang sesuai" : "Belum ada jurnal" }}
              </p>
              <p class="mt-1 text-sm text-muted">
                {{
                  search
                    ? "Coba kode transaksi lain."
                    : "Klik Tambah Jurnal untuk mencatat transaksi pertama."
                }}
              </p>
            </div>
          </template>
        </DataTable>
      </div>
    </UCard>
  </div>
</template>
