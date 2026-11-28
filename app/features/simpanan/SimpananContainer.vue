<script setup lang="ts">
import type { JenisPengajuan } from "./model";
import { openModal } from "~/composables/modal";
import { useAnggotaOptions, useCurrentActor } from "~/composables/useActorAnggota";
import { MONITORING_SIMPANAN_KEY } from "~/features/monitoring/model";
import {
  PEMINDAHBUKUAN_LIST_KEY,
  PEMINDAHBUKUAN_PENDING_KEY,
} from "~/features/pemindahbukuan/data";
import { can } from "~/utils/auth";
import DaftarMutasiSimpanan from "./components/DaftarMutasiSimpanan.vue";
import ModalPembelianSaham from "./components/ModalPembelianSaham.vue";
import ModalPenarikanTabungan from "./components/ModalPenarikanTabungan.vue";
import ModalSetoranTabungan from "./components/ModalSetoranTabungan.vue";
import RingkasanSaldo from "./components/RingkasanSaldo.vue";
import {
  APPROVAL_SIMPANAN_PENDING_KEY,
  getSaldoSimpananKey,
  SIMPANAN_MUTASI_MEMBER_KEY,
  SIMPANAN_MUTASI_MEMBERS_KEY,
} from "./data";
import { getAnggotaOptions, pengajuanJenisList, pengajuanLabels } from "./model";

const { actorId, actorName, actorRole } = useCurrentActor();
const canSelectMember = computed(() => can(actorRole.value, "inputSimpanan", "view"));
const selection = shallowRef<number>();

const {
  data: members,
  status: membersStatus,
  error: membersError,
  refresh: refreshMembers,
} = useAnggotaOptions({
  enabled: canSelectMember,
});

const memberOptions = computed(() => [
  ...(actorId.value !== undefined
    ? [{ label: `${actorName.value} (Saya)`, value: actorId.value, disabled: false }]
    : []),
  ...(canSelectMember.value
    ? getAnggotaOptions(members.value?.data ?? []).filter(
        (member) => member.value !== actorId.value,
      )
    : []),
]);

const userId = computed({
  get: () => (canSelectMember.value ? (selection.value ?? actorId.value) : actorId.value),
  set: (value: number | undefined) => {
    if (
      canSelectMember.value &&
      value !== undefined &&
      memberOptions.value.some((member) => member.value === value && !member.disabled)
    ) {
      selection.value = value;
    }
  },
});

const selectedMember = computed(() =>
  members.value?.data.find((member) => member.id === userId.value),
);
const memberName = computed(() =>
  userId.value === actorId.value ? actorName.value : (selectedMember.value?.name ?? ""),
);
const canManage = computed(
  () =>
    userId.value !== undefined &&
    (userId.value === actorId.value || !!selectedMember.value?.noAnggota?.trim()),
);

watch([actorId, canSelectMember], () => {
  selection.value = undefined;
});

async function refreshAfterCreate(targetId: number, result?: { paidFromTabungan: boolean }) {
  const keys = [
    getSaldoSimpananKey(targetId),
    SIMPANAN_MUTASI_MEMBER_KEY,
    SIMPANAN_MUTASI_MEMBERS_KEY,
    MONITORING_SIMPANAN_KEY,
    ...(result?.paidFromTabungan
      ? [PEMINDAHBUKUAN_PENDING_KEY, PEMINDAHBUKUAN_LIST_KEY]
      : [APPROVAL_SIMPANAN_PENDING_KEY]),
  ];
  await refreshNuxtData(keys);
}

const pengajuanModals = {
  tabungan: ModalSetoranTabungan,
  saham: ModalPembelianSaham,
  penarikan: ModalPenarikanTabungan,
};

function openForm(jenis: JenisPengajuan) {
  const currentUserId = userId.value;
  if (!canManage.value || currentUserId === undefined) return;
  openModal(pengajuanModals[jenis], {
    userId: currentUserId,
    memberName: memberName.value,
    refresh: (result?: { paidFromTabungan: boolean }) => refreshAfterCreate(currentUserId, result),
  });
}
</script>

<template>
  <div class="min-w-0 space-y-6">
    <div>
      <h2 class="text-2xl font-semibold text-highlighted">Simpanan</h2>
      <p class="mt-1 text-sm text-muted">
        Lihat saldo, kepemilikan saham, dan riwayat simpanan, serta ajukan transaksi untuk anggota
        terpilih.
      </p>
    </div>
    <UCard v-if="canSelectMember">
      <div class="space-y-4">
        <UFormField
          label="Anggota"
          description="Pilih anggota dalam cakupan akses Anda. Default adalah akun Anda sendiri."
        >
          <USelectMenu
            v-model="userId"
            :items="memberOptions"
            value-key="value"
            placeholder="Cari nama atau nomor anggota..."
            :loading="membersStatus === 'pending'"
            :disabled="membersStatus !== 'success'"
            class="w-full"
          />
        </UFormField>
        <UAlert
          v-if="membersError"
          role="alert"
          title="Gagal Memuat Pilihan Anggota"
          description="Simpanan Anda tetap dapat dilihat. Coba lagi untuk memilih anggota lain."
          color="error"
          variant="subtle"
          :actions="[{ label: 'Coba lagi', color: 'error', onClick: () => refreshMembers() }]"
        />
      </div>
    </UCard>
    <div v-if="userId !== undefined" class="min-w-0 space-y-6">
      <RingkasanSaldo :user-id="userId" />
      <div v-if="canManage" class="flex flex-wrap justify-end gap-3">
        <UButton
          v-for="jenis in pengajuanJenisList"
          :key="jenis"
          :icon="pengajuanLabels[jenis].icon"
          @click="openForm(jenis)"
        >
          {{ pengajuanLabels[jenis].title }}
        </UButton>
      </div>
      <DaftarMutasiSimpanan scope="member" :user-id="userId" />
    </div>
    <USkeleton v-else class="h-40 w-full" />
  </div>
</template>
