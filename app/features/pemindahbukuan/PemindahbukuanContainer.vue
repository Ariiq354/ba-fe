<script setup lang="ts">
import type { DropdownMenuItem } from "@nuxt/ui";
import type { Pemindahbukuan, PemindahbukuanResponse, TipePemindahbukuan } from "./model";
import type { StatusMutasi } from "~/features/simpanan/model";
import InputSearch from "~/components/input/InputSearch.vue";
import { openModal } from "~/composables/modal";
import { useAnggotaOptions, useCurrentActor } from "~/composables/useActorAnggota";
import { usePaginatedList } from "~/composables/usePaginatedList";
import { statusMutasiOptions } from "~/features/simpanan/model";
import { can } from "~/utils/auth";
import ModalDetailPemindahbukuan from "./components/ModalDetailPemindahbukuan.vue";
import ModalPengajuanPemindahbukuan from "./components/ModalPengajuanPemindahbukuan.vue";
import ModalProsesPemindahbukuan from "./components/ModalProsesPemindahbukuan.vue";
import TabelPemindahbukuan from "./components/TabelPemindahbukuan.vue";
import { PEMINDAHBUKUAN_LIST_KEY, refreshPemindahbukuanData } from "./data";
import { canCancelPemindahbukuan, tipePemindahbukuanOptions } from "./model";

const { actorId, actorRole } = useCurrentActor();
const canBuyback = computed(() => can(actorRole.value, "approvalPemindahbukuan", "manage"));

const search = shallowRef("");
const statusFilter = shallowRef<"all" | StatusMutasi>("all");
const tipe = shallowRef<"all" | TipePemindahbukuan>("all");

const { data: members, error: membersError, refresh: refreshMembers } = useAnggotaOptions();

const accessibleSourceIds = computed(() => members.value?.data.map((member) => member.id) ?? []);
const tipeOptions = [{ label: "Semua jenis", value: "all" as const }, ...tipePemindahbukuanOptions];

const { page, data, status, error, total, refreshList } = usePaginatedList<PemindahbukuanResponse>(
  "/api/v1/pemindahbukuan",
  {
    key: PEMINDAHBUKUAN_LIST_KEY,
    query: () => ({
      search: search.value,
      status: statusFilter.value,
      tipePemindahbukuan: tipe.value,
    }),
    filters: [search, statusFilter, tipe],
  },
);

function refreshAfterChange(userIds: number[]) {
  return refreshPemindahbukuanData(userIds, refreshList, PEMINDAHBUKUAN_LIST_KEY);
}

function openForm() {
  openModal(ModalPengajuanPemindahbukuan, { refresh: refreshAfterChange });
}

function viewTransfer(transfer: Pemindahbukuan) {
  openModal(ModalDetailPemindahbukuan, { transfer });
}

function cancelTransfer(transfer: Pemindahbukuan) {
  if (status.value === "pending" || transfer.statusApproved !== "pending") return;
  if (
    !canCancelPemindahbukuan(transfer, actorId.value, accessibleSourceIds.value, canBuyback.value)
  )
    return;
  openModal(ModalProsesPemindahbukuan, {
    transfer,
    action: "cancel",
    refresh: refreshAfterChange,
  });
}

function getDropdownItems(transfer: Pemindahbukuan): DropdownMenuItem[] {
  if (
    !canCancelPemindahbukuan(transfer, actorId.value, accessibleSourceIds.value, canBuyback.value)
  )
    return [];
  return [
    {
      label: "Batalkan Pengajuan",
      icon: "i-tabler-ban",
      color: "warning",
      onSelect: () => cancelTransfer(transfer),
    },
  ];
}
</script>

<template>
  <div class="min-w-0 space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 class="text-2xl font-semibold text-highlighted">Pemindahbukuan</h2>
        <p class="mt-1 text-sm text-muted">
          Pindahkan tabungan atau saham antaranggota, atau konversikan tabungan menjadi saham.
        </p>
      </div>
      <UButton icon="i-tabler-plus" class="justify-center" @click="openForm">
        Ajukan Pemindahbukuan
      </UButton>
    </div>
    <UCard>
      <div class="min-w-0 space-y-4">
        <div class="flex flex-col gap-3 lg:flex-row">
          <InputSearch
            v-model="search"
            placeholder="Cari kode transaksi..."
            aria-label="Cari pemindahbukuan"
          />
        </div>
        <div class="grid gap-3 sm:grid-cols-2">
          <USelect
            v-model="tipe"
            :items="tipeOptions"
            aria-label="Filter jenis pemindahbukuan"
            class="w-full"
          />
          <USelect
            v-model="statusFilter"
            :items="statusMutasiOptions"
            aria-label="Filter status pemindahbukuan"
            class="w-full"
          />
        </div>
        <UAlert
          v-if="membersError"
          role="alert"
          title="Gagal Memuat Akses Anggota"
          description="Aksi pembatalan belum tersedia. Silakan coba lagi."
          color="error"
          variant="subtle"
          :actions="[{ label: 'Coba lagi', color: 'error', onClick: () => refreshMembers() }]"
        />
        <UAlert
          v-if="error"
          role="alert"
          title="Gagal Memuat Pemindahbukuan"
          description="Riwayat belum dapat dimuat. Silakan coba lagi."
          color="error"
          variant="subtle"
          :actions="[{ label: 'Coba lagi', color: 'error', onClick: refreshList }]"
        />
        <TabelPemindahbukuan
          v-else
          v-model:page="page"
          :data="data?.data ?? []"
          :loading="status === 'pending'"
          :total="total"
          :dropdown-items="getDropdownItems"
          @view="viewTransfer"
        />
      </div>
    </UCard>
  </div>
</template>
