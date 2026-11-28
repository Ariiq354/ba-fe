<script setup lang="ts">
import type { DropdownMenuItem } from "@nuxt/ui";
import type { MutasiResponse, MutasiScope, MutasiSimpanan, StatusMutasi } from "../model";
import InputSearch from "~/components/input/InputSearch.vue";
import DataTable from "~/components/table/DataTable.vue";
import { openModal } from "~/composables/modal";
import { useAnggotaOptions, useCurrentActor } from "~/composables/useActorAnggota";
import { usePaginatedList } from "~/composables/usePaginatedList";
import { MONITORING_SIMPANAN_KEY } from "~/features/monitoring/model";
import {
  APPROVAL_SIMPANAN_PENDING_KEY,
  getSaldoSimpananKey,
  SIMPANAN_MUTASI_MEMBER_KEY,
  SIMPANAN_MUTASI_MEMBERS_KEY,
} from "../data";
import {
  canCancelMutasi,
  getAnggotaOptions,
  jenisSimpananOptions,
  jenisTransaksiOptions,
  mutasiColumns,
  statusMutasiLabels,
  statusMutasiOptions,
} from "../model";
import ModalDetailMutasi from "./ModalDetailMutasi.vue";
import ModalProsesMutasi from "./ModalProsesMutasi.vue";

const { scope, userId } = defineProps<{ scope: MutasiScope; userId?: number }>();

const { actorId } = useCurrentActor();
const search = shallowRef("");
const statusFilter = shallowRef<"all" | StatusMutasi>("all");
const jenisSimpanan = shallowRef<"all" | "tabungan" | "saham">("all");
const jenisTransaksi = shallowRef<"all" | "setoran" | "penarikan">("all");
const selectedUserId = shallowRef<number | "all">("all");

const {
  data: members,
  status: membersStatus,
  error: membersError,
  refresh: refreshMembers,
} = useAnggotaOptions({
  enabled: () => scope === "members",
});

const memberOptions = computed(() => [
  { label: "Semua anggota", value: "all" as const },
  ...getAnggotaOptions(members.value?.data ?? []),
]);

const targetUserId = computed(() =>
  scope === "member" ? userId : selectedUserId.value === "all" ? undefined : selectedUserId.value,
);

const listKey = computed(() =>
  scope === "member" ? SIMPANAN_MUTASI_MEMBER_KEY : SIMPANAN_MUTASI_MEMBERS_KEY,
);

const { page, data, status, error, total, refreshList } = usePaginatedList<MutasiResponse>(
  "/api/v1/simpanan/mutasi",
  {
    key: listKey,
    query: () => ({
      search: search.value,
      status: statusFilter.value,
      jenisSimpanan: jenisSimpanan.value,
      jenisTransaksi: jenisTransaksi.value,
      userId: targetUserId.value,
    }),
    filters: [search, statusFilter, jenisSimpanan, jenisTransaksi, targetUserId],
  },
);

watch(
  () => userId,
  () => {
    if (scope !== "member") return;
    search.value = "";
    statusFilter.value = "all";
    jenisSimpanan.value = "all";
    jenisTransaksi.value = "all";
  },
);

const columns = computed(() =>
  scope === "member"
    ? mutasiColumns.filter(
        (column) => !("accessorKey" in column && column.accessorKey === "memberName"),
      )
    : mutasiColumns,
);

async function refreshAfterChange(mutasiUserId: number) {
  const siblingKey = scope === "member" ? SIMPANAN_MUTASI_MEMBERS_KEY : SIMPANAN_MUTASI_MEMBER_KEY;
  await Promise.all([
    refreshList(),
    refreshNuxtData([
      siblingKey,
      APPROVAL_SIMPANAN_PENDING_KEY,
      MONITORING_SIMPANAN_KEY,
      getSaldoSimpananKey(mutasiUserId),
    ]),
  ]);
}

function viewMutasi(mutasi: MutasiSimpanan) {
  openModal(ModalDetailMutasi, { mutasi });
}

function processMutasi(mutasi: MutasiSimpanan, action: "approve" | "reject" | "cancel") {
  if (status.value === "pending" || mutasi.statusApproved !== "pending") return;
  if (action === "cancel") {
    if (scope !== "member" || !canCancelMutasi(mutasi, actorId.value)) return;
  } else if (scope !== "members") {
    return;
  }
  openModal(ModalProsesMutasi, { mutasi, action, refresh: refreshAfterChange });
}

function getDropdownItems(mutasi: MutasiSimpanan): DropdownMenuItem[] {
  if (mutasi.statusApproved !== "pending") return [];
  const items: DropdownMenuItem[] = [];
  if (scope === "members") {
    items.push(
      {
        label: "Setujui",
        icon: "i-tabler-check",
        onSelect: () => processMutasi(mutasi, "approve"),
      },
      {
        label: "Tolak",
        icon: "i-tabler-x",
        color: "error",
        onSelect: () => processMutasi(mutasi, "reject"),
      },
    );
  }
  if (scope === "member" && canCancelMutasi(mutasi, actorId.value)) {
    items.push({
      label: "Batalkan Pengajuan",
      icon: "i-tabler-ban",
      color: "warning",
      onSelect: () => processMutasi(mutasi, "cancel"),
    });
  }
  return items;
}
</script>

<template>
  <UCard>
    <div class="min-w-0 space-y-4">
      <div class="flex flex-col gap-3 lg:flex-row">
        <InputSearch
          v-model="search"
          placeholder="Cari kode transaksi..."
          aria-label="Cari mutasi simpanan"
        />
        <USelectMenu
          v-if="scope === 'members'"
          v-model="selectedUserId"
          :items="memberOptions"
          value-key="value"
          :loading="membersStatus === 'pending'"
          :disabled="membersStatus !== 'success'"
          aria-label="Filter anggota"
          class="w-full lg:w-80"
        />
      </div>
      <div class="grid gap-3 sm:grid-cols-3">
        <USelect
          v-model="statusFilter"
          :items="statusMutasiOptions"
          aria-label="Filter status transaksi"
          class="w-full"
        />
        <USelect
          v-model="jenisSimpanan"
          :items="jenisSimpananOptions"
          aria-label="Filter jenis simpanan"
          class="w-full"
        />
        <USelect
          v-model="jenisTransaksi"
          :items="jenisTransaksiOptions"
          aria-label="Filter jenis transaksi"
          class="w-full"
        />
      </div>
      <UAlert
        v-if="scope === 'members' && membersError"
        role="alert"
        title="Gagal Memuat Pilihan Anggota"
        color="error"
        variant="subtle"
        :actions="[{ label: 'Coba lagi', color: 'error', onClick: () => refreshMembers() }]"
      />
      <UAlert
        v-if="error"
        role="alert"
        title="Gagal Memuat Mutasi Simpanan"
        description="Data transaksi belum dapat dimuat. Silakan coba lagi."
        color="error"
        variant="subtle"
        :actions="[
          { label: 'Coba lagi', color: 'error', variant: 'outline', onClick: refreshList },
        ]"
      />
      <DataTable
        v-else
        v-model:page="page"
        :data="data?.data ?? []"
        :columns="columns"
        :loading="status === 'pending'"
        :total="total"
        :dropdown-items="getDropdownItems"
        viewable
        enumerate
        pagination
        @view="viewMutasi"
      >
        <template #statusApproved-cell="{ row }">
          <UBadge :color="statusMutasiLabels[row.original.statusApproved].color" variant="subtle">
            {{ statusMutasiLabels[row.original.statusApproved].label }}
          </UBadge>
        </template>
        <template #empty>
          <div class="py-8 text-center">
            <UIcon name="i-tabler-wallet" aria-hidden="true" class="mb-2 size-8 text-dimmed" />
            <p class="font-medium text-highlighted">Tidak ada mutasi simpanan</p>
            <p class="mt-1 text-sm text-muted">
              Coba kata kunci atau filter lain untuk melihat transaksi.
            </p>
          </div>
        </template>
      </DataTable>
    </div>
  </UCard>
</template>
