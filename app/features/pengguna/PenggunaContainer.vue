<script setup lang="ts">
import type { Pengguna, PenggunaResponse, RolePengguna, StatusPenggunaFilter } from "./model";
import InputSearch from "~/components/input/InputSearch.vue";
import DataTable from "~/components/table/DataTable.vue";
import { getImageUrl } from "~/composables/fetch";
import { openModal } from "~/composables/modal";
import { useToastError, useToastSuccess } from "~/composables/toast";
import { clearAnggotaOptionsCache, useCurrentActor } from "~/composables/useActorAnggota";
import { usePaginatedList } from "~/composables/usePaginatedList";
import { authClient } from "~/utils/auth";
import { extractErrorMessage } from "~/utils/error";
import ModalDetailPengguna from "./components/ModalDetailPengguna.vue";
import {
  canChangePenggunaRole,
  formatPenggunaRole,
  getPenggunaStatus,
  PENGGUNA_LIST_KEY,
  penggunaColumns,
  rolePenggunaOptions,
  rolePenggunaSchema,
  statusFilterOptions,
  statusPenggunaLabels,
} from "./model";

const { actorId } = useCurrentActor();
const search = shallowRef("");
const statusFilter = shallowRef<StatusPenggunaFilter>("all");
const pendingRoles = shallowRef<Partial<Record<number, RolePengguna>>>({});

const { page, data, status, error, total, refreshList } = usePaginatedList<
  PenggunaResponse,
  { search: string; status: StatusPenggunaFilter }
>("/api/v1/pengguna", {
  key: PENGGUNA_LIST_KEY,
  query: () => ({ search: search.value, status: statusFilter.value }),
  filters: [search, statusFilter],
});

interface PenggunaRowMeta {
  status: ReturnType<typeof getPenggunaStatus>;
  selectedRole: RolePengguna | undefined;
  roleOptions: Array<{ label: string | undefined; value: RolePengguna; disabled: boolean }>;
  isCurrentUser: boolean;
  isPending: boolean;
}

const rowMetaMap = computed(() => {
  const map = new Map<number, PenggunaRowMeta>();
  for (const pengguna of data.value?.data ?? []) {
    const pendingRole = pendingRoles.value[pengguna.id];
    const parsedRole = pendingRole
      ? { success: true as const, data: pendingRole }
      : rolePenggunaSchema.safeParse(pengguna.role ?? "user");

    map.set(pengguna.id, {
      status: getPenggunaStatus(pengguna),
      selectedRole: parsedRole.success ? parsedRole.data : undefined,
      roleOptions: rolePenggunaOptions.map((option) => ({
        ...option,
        disabled: !canChangePenggunaRole(pengguna, option.value),
      })),
      isCurrentUser: actorId.value !== undefined && actorId.value === pengguna.id,
      isPending: !!pendingRole,
    });
  }
  return map;
});

function getRowMeta(pengguna: Pengguna): PenggunaRowMeta {
  return (
    rowMetaMap.value.get(pengguna.id) ?? {
      status: getPenggunaStatus(pengguna),
      selectedRole: undefined,
      roleOptions: rolePenggunaOptions.map((option) => ({
        ...option,
        disabled: !canChangePenggunaRole(pengguna, option.value),
      })),
      isCurrentUser: actorId.value !== undefined && actorId.value === pengguna.id,
      isPending: !!pendingRoles.value[pengguna.id],
    }
  );
}

function setPendingRole(id: number, role: RolePengguna) {
  pendingRoles.value = { ...pendingRoles.value, [id]: role };
}

function clearPendingRole(id: number) {
  const { [id]: _, ...rest } = pendingRoles.value;
  pendingRoles.value = rest;
}

function viewPengguna(pengguna: Pengguna) {
  openModal(ModalDetailPengguna, { pengguna, refresh: refreshList });
}

async function setPenggunaRole(pengguna: Pengguna, value: unknown) {
  const result = rolePenggunaSchema.safeParse(value);
  const meta = getRowMeta(pengguna);
  if (!result.success || meta.isCurrentUser || meta.isPending || status.value === "pending") return;
  const role = result.data;
  if (role === (pengguna.role ?? "user") || !canChangePenggunaRole(pengguna, role)) return;

  setPendingRole(pengguna.id, role);
  try {
    const { error: setRoleError } = await authClient.admin.setRole({
      userId: String(pengguna.id),
      role,
    });
    if (setRoleError) throw new Error(setRoleError.message || "Role pengguna gagal diubah.");
  } catch (err) {
    useToastError(
      "Gagal Mengubah Role",
      extractErrorMessage(err, "Role pengguna gagal diubah. Silakan coba lagi."),
    );
    clearPendingRole(pengguna.id);
    return;
  }

  clearAnggotaOptionsCache();
  useToastSuccess(
    "Role Berhasil Diubah",
    `${pengguna.name} sekarang menjadi ${formatPenggunaRole(role)}.`,
  );
  try {
    await refreshList();
  } catch {
    useToastError(
      "Gagal Memuat Ulang Data",
      "Role sudah tersimpan, tetapi data terbaru belum dapat dimuat. Silakan muat ulang halaman.",
    );
  } finally {
    clearPendingRole(pengguna.id);
  }
}
</script>

<template>
  <div class="min-w-0 space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 class="text-2xl font-semibold text-highlighted">Daftar Pengguna</h2>
        <p class="mt-1 text-sm text-muted">
          Lihat profil pengguna, verifikasi pendaftaran, dan kelola role pengguna.
        </p>
      </div>
    </div>

    <UCard>
      <div class="min-w-0 space-y-4">
        <div class="flex flex-col gap-3 sm:flex-row">
          <InputSearch
            v-model="search"
            placeholder="Cari nama, email, atau nomor anggota..."
            aria-label="Cari pengguna"
          />
          <USelect
            v-model="statusFilter"
            :items="statusFilterOptions"
            aria-label="Filter status pengguna"
            class="w-full sm:w-56"
          />
        </div>

        <UAlert
          v-if="error"
          role="alert"
          title="Gagal Memuat Pengguna"
          description="Data pengguna belum dapat dimuat. Silakan coba lagi."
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
          :data="data?.data ?? []"
          :columns="penggunaColumns"
          :loading="status === 'pending'"
          :total="total"
          enumerate
          pagination
        >
          <template #name-cell="{ row }">
            <div class="flex items-center gap-3">
              <UAvatar
                :src="getImageUrl(row.original.image)"
                :alt="row.original.name"
                size="lg"
                width="36"
                height="36"
              />
              <div class="space-y-0.5">
                <p class="font-medium">
                  {{ row.original.name }}
                </p>
                <p v-if="row.original.username" class="text-sm text-muted">
                  @{{ row.original.username }}
                </p>
              </div>
            </div>
          </template>
          <template #noAnggota-cell="{ row }">
            <span class="font-mono tabular-nums">{{ row.original.noAnggota || "—" }}</span>
          </template>
          <template #kelompok-cell="{ row }">
            <div>
              <p>{{ row.original.namaKelompok }}</p>
              <p class="text-xs text-muted">
                {{ row.original.kodeKelompok }}
              </p>
            </div>
          </template>
          <template #role-cell="{ row }">
            <USelect
              :model-value="getRowMeta(row.original).selectedRole"
              :items="getRowMeta(row.original).roleOptions"
              :loading="getRowMeta(row.original).isPending"
              :disabled="
                status === 'pending' ||
                getRowMeta(row.original).isPending ||
                row.original.banned === true ||
                getRowMeta(row.original).isCurrentUser
              "
              :aria-label="`Role ${row.original.name}`"
              size="sm"
              class="w-40"
              @update:model-value="setPenggunaRole(row.original, $event)"
            />
          </template>
          <template #status-cell="{ row }">
            <div class="space-y-1">
              <UBadge
                :color="statusPenggunaLabels[getRowMeta(row.original).status].color"
                variant="subtle"
              >
                {{ statusPenggunaLabels[getRowMeta(row.original).status].label }}
              </UBadge>
              <p
                v-if="getRowMeta(row.original).status === 'banned' && row.original.banReason"
                class="max-w-xs text-xs text-muted whitespace-normal"
              >
                {{ row.original.banReason }}
              </p>
            </div>
          </template>
          <template #pengelolaan-cell="{ row }">
            <UButton
              :icon="
                getRowMeta(row.original).status === 'pending'
                  ? 'i-tabler-user-check'
                  : 'i-tabler-eye'
              "
              :color="getRowMeta(row.original).status === 'pending' ? 'primary' : 'neutral'"
              size="sm"
              variant="soft"
              :disabled="status === 'pending'"
              @click="viewPengguna(row.original)"
            >
              {{ getRowMeta(row.original).status === "pending" ? "Verifikasi" : "Lihat Profil" }}
            </UButton>
          </template>
          <template #empty>
            <div class="py-8 text-center">
              <UIcon name="i-tabler-users" aria-hidden="true" class="mb-2 size-8 text-dimmed" />
              <p class="font-medium text-highlighted">
                {{
                  search || statusFilter !== "all"
                    ? "Tidak ada pengguna yang sesuai"
                    : "Belum ada pengguna"
                }}
              </p>
              <p class="mt-1 text-sm text-muted">
                {{
                  search || statusFilter !== "all"
                    ? "Coba kata kunci atau status lain."
                    : "Pengguna yang mendaftar akan tampil di sini."
                }}
              </p>
            </div>
          </template>
        </DataTable>
      </div>
    </UCard>
  </div>
</template>
