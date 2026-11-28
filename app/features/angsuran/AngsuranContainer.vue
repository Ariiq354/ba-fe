<script setup lang="ts">
import type { DropdownMenuItem } from "@nuxt/ui";
import type { Angsuran, AngsuranAction, AngsuranResponse } from "./model";
import type { StatusMutasi } from "~/features/simpanan/model";
import InputSearch from "~/components/input/InputSearch.vue";
import { openModal } from "~/composables/modal";
import { useCurrentActor } from "~/composables/useActorAnggota";
import { usePaginatedList } from "~/composables/usePaginatedList";
import { statusMutasiOptions } from "~/features/simpanan/model";
import ModalDetailAngsuran from "./components/ModalDetailAngsuran.vue";
import ModalPengajuanAngsuran from "./components/ModalPengajuanAngsuran.vue";
import ModalProsesAngsuran from "./components/ModalProsesAngsuran.vue";
import TabelAngsuran from "./components/TabelAngsuran.vue";
import { ANGSURAN_APPROVAL_LIST_KEY, ANGSURAN_LIST_KEY, refreshAngsuranData } from "./data";
import { canCancelAngsuran } from "./model";

const { approval = false } = defineProps<{ approval?: boolean }>();

const { actorId } = useCurrentActor();
const search = shallowRef("");
const statusFilter = shallowRef<"all" | StatusMutasi>("all");
const listKey = computed(() => (approval ? ANGSURAN_APPROVAL_LIST_KEY : ANGSURAN_LIST_KEY));

const { page, data, status, error, total, refreshList } = usePaginatedList<
  AngsuranResponse,
  { search: string; status: "all" | StatusMutasi }
>("/api/v1/angsuran", {
  key: listKey,
  query: () => ({ search: search.value, status: statusFilter.value }),
  filters: [search, statusFilter],
});

async function refreshData(userId: number) {
  await Promise.all([refreshList(), refreshAngsuranData(userId, listKey.value)]);
}

function openForm() {
  openModal(ModalPengajuanAngsuran, {
    refresh: refreshData,
  });
}

function viewAngsuran(item: Angsuran) {
  openModal(ModalDetailAngsuran, { angsuran: item });
}

function processAngsuran(item: Angsuran, action: AngsuranAction) {
  if (status.value !== "success" || item.statusApproved !== "pending") return;
  if (action === "cancel" ? approval || !canCancelAngsuran(item, actorId.value) : !approval) return;
  openModal(ModalProsesAngsuran, { angsuran: item, action, refresh: refreshData });
}

function getDropdownItems(item: Angsuran): DropdownMenuItem[] {
  if (status.value !== "success" || item.statusApproved !== "pending") return [];
  if (approval)
    return [
      {
        label: "Setujui",
        icon: "i-tabler-check",
        onSelect: () => processAngsuran(item, "approve"),
      },
      {
        label: "Tolak",
        icon: "i-tabler-x",
        color: "error",
        onSelect: () => processAngsuran(item, "reject"),
      },
    ];
  return canCancelAngsuran(item, actorId.value)
    ? [
        {
          label: "Batalkan Pengajuan",
          icon: "i-tabler-ban",
          color: "warning",
          onSelect: () => processAngsuran(item, "cancel"),
        },
      ]
    : [];
}
</script>

<template>
  <div class="min-w-0 space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 class="text-2xl font-semibold text-highlighted">
          {{ approval ? "Daftar Angsuran" : "Angsuran" }}
        </h2>
        <p class="mt-1 text-sm text-muted">
          {{
            approval
              ? "Tinjau pengajuan angsuran untuk disetujui atau ditolak."
              : "Ajukan angsuran dan pantau status pembayaran pembiayaan."
          }}
        </p>
      </div>
      <UButton v-if="!approval" icon="i-tabler-plus" class="justify-center" @click="openForm">
        Ajukan Angsuran
      </UButton>
    </div>
    <UCard>
      <div class="min-w-0 space-y-4">
        <div class="flex flex-col gap-3 lg:flex-row">
          <InputSearch
            v-model="search"
            placeholder="Cari kode transaksi..."
            aria-label="Cari angsuran"
          />
          <USelect
            v-model="statusFilter"
            :items="statusMutasiOptions"
            aria-label="Filter status angsuran"
            class="w-full lg:w-48"
          />
        </div>
        <UAlert
          v-if="error"
          role="alert"
          title="Gagal Memuat Angsuran"
          color="error"
          variant="subtle"
          :actions="[{ label: 'Coba lagi', color: 'error', onClick: refreshList }]"
        />
        <TabelAngsuran
          v-else
          v-model:page="page"
          :data="data?.data ?? []"
          :loading="status === 'pending'"
          :total="total"
          :dropdown-items="getDropdownItems"
          @view="viewAngsuran"
        />
      </div>
    </UCard>
  </div>
</template>
