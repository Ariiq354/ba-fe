<script setup lang="ts">
import type { ShuResponse } from "./model";
import DataTable from "~/components/table/DataTable.vue";
import { useApi } from "~/composables/fetch";
import { useAnggotaOptions, useCurrentActor } from "~/composables/useActorAnggota";
import { getAnggotaOptions } from "~/features/simpanan/model";
import { hasRole } from "~/utils/auth";
import { getJakartaYear } from "~/utils/date";
import { SHU_LIST_KEY, shuColumns } from "./model";

const { session, actorId, actorName, actorRole } = useCurrentActor();
const isAdmin = computed(() => hasRole(actorRole.value, "admin"));
const tahun = shallowRef(getJakartaYear());
const selection = shallowRef<number>();

const {
  data: members,
  status: membersStatus,
  error: membersError,
  refresh: refreshMembers,
} = useAnggotaOptions({ enabled: isAdmin });

const memberOptions = computed(() => [
  ...(actorId.value !== undefined
    ? [{ label: `${actorName.value} (Saya)`, value: actorId.value }]
    : []),
  ...getAnggotaOptions(members.value?.data ?? []).filter(
    (member) => member.value !== actorId.value,
  ),
]);

const userId = computed({
  get: () => (isAdmin.value ? (selection.value ?? actorId.value) : actorId.value),
  set: (value: number | undefined) => {
    if (
      isAdmin.value &&
      value !== undefined &&
      memberOptions.value.some(
        (member) => member.value === value && !("disabled" in member && member.disabled),
      )
    ) {
      selection.value = value;
    }
  },
});

const hasUserId = computed(() => userId.value !== undefined);

watch([actorId, isAdmin], () => {
  selection.value = undefined;
});

const { data, status, error, refresh } = useApi<ShuResponse>("/api/v1/shu", {
  key: SHU_LIST_KEY,
  query: { tahun, userId },
  enabled: hasUserId,
  watch: [hasUserId],
});

function updateTahun(value: number) {
  if (Number.isInteger(value) && value >= 1 && value <= 9999) tahun.value = value;
}
</script>

<template>
  <div class="min-w-0 space-y-6">
    <h2 class="text-2xl font-semibold text-highlighted">Bagi Hasil Usaha</h2>
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end">
      <UFormField label="Tahun">
        <UInputNumber
          :model-value="tahun"
          :min="1"
          :max="9999"
          :step="1"
          :format-options="{ useGrouping: false, maximumFractionDigits: 0 }"
          disable-wheel-change
          class="w-40"
          @update:model-value="updateTahun"
        />
      </UFormField>
      <UFormField v-if="isAdmin" label="Anggota" class="w-full sm:max-w-sm">
        <USelectMenu
          v-model="userId"
          :items="memberOptions"
          value-key="value"
          :loading="membersStatus === 'pending'"
          :disabled="membersStatus !== 'success'"
          placeholder="Pilih anggota"
          class="w-full"
        />
      </UFormField>
    </div>
    <UAlert
      v-if="isAdmin && membersError"
      role="alert"
      title="Gagal Memuat Pilihan Anggota"
      color="error"
      variant="subtle"
      :actions="[{ label: 'Coba lagi', color: 'error', onClick: () => refreshMembers() }]"
    />
    <UCard class="min-w-0">
      <UAlert
        v-if="error"
        role="alert"
        title="Gagal Memuat SHU"
        color="error"
        variant="subtle"
        :actions="[{ label: 'Coba lagi', color: 'error', onClick: () => refresh() }]"
      />
      <DataTable
        v-else
        :data="data?.data ?? []"
        :columns="shuColumns"
        :loading="session.isPending || status === 'pending'"
      >
        <template #empty>
          <p class="py-8 text-center text-muted">Belum ada SHU untuk tahun ini.</p>
        </template>
      </DataTable>
    </UCard>
  </div>
</template>
