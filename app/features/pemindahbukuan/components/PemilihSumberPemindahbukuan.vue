<script setup lang="ts">
import type { AnggotaSimpanan, SaldoSimpanan } from "~/features/simpanan/model";
import { formatRupiah } from "~/utils/format";

export interface SourceOptionItem {
  label: string;
  value: number;
  disabled: boolean;
}

const {
  canDelegate,
  actorName,
  sourceOptions,
  hasAvailableSource,
  sourceStatus,
  sourceError,
  sourceMember,
  balanceEnabled,
  balance,
  balanceStatus,
  balanceError,
  shareMode,
  disabled,
} = defineProps<{
  canDelegate: boolean;
  actorName: string;
  sourceOptions: SourceOptionItem[];
  hasAvailableSource: boolean;
  sourceStatus: string;
  sourceError: unknown;
  sourceMember?: AnggotaSimpanan;
  balanceEnabled: boolean;
  balance?: SaldoSimpanan;
  balanceStatus: string;
  balanceError: unknown;
  shareMode: boolean;
  disabled: boolean;
}>();

const emit = defineEmits<{
  refreshSources: [];
  refreshBalance: [];
}>();

const sourceId = defineModel<number | undefined>("sourceId");

const selectedSourceId = computed({
  get: () => sourceId.value,
  set: (id: number | undefined) => {
    if (
      canDelegate &&
      !disabled &&
      sourceOptions.some((option) => option.value === id && !option.disabled)
    ) {
      sourceId.value = id;
    }
  },
});

const formattedBalance = computed(() => {
  if (!balanceEnabled || balanceStatus !== "success" || !balance) return "—";
  return shareMode
    ? `${balance.jumlahSahamEfektif.toLocaleString("id-ID")} lembar`
    : formatRupiah(balance.saldoEfektif);
});
</script>

<template>
  <div class="space-y-3 rounded-lg border border-default p-4">
    <div class="flex items-center justify-between gap-2">
      <h3 class="font-medium text-highlighted">Sumber</h3>
      <UButton
        v-if="balanceEnabled"
        icon="i-tabler-refresh"
        color="neutral"
        variant="ghost"
        size="xs"
        :loading="balanceStatus === 'pending'"
        :disabled="disabled"
        aria-label="Muat ulang saldo sumber"
        @click="emit('refreshBalance')"
      />
    </div>
    <UFormField v-if="canDelegate" label="Anggota Sumber" name="idUserSumber" required>
      <USelectMenu
        v-model="selectedSourceId"
        :items="sourceOptions"
        value-key="value"
        placeholder="Pilih anggota sumber"
        :loading="sourceStatus === 'pending'"
        :disabled="sourceStatus !== 'success' || disabled"
        class="w-full"
      />
    </UFormField>
    <p v-else class="font-medium">{{ actorName }} (Saya)</p>
    <UAlert
      v-if="sourceError"
      role="alert"
      title="Gagal Memuat Anggota Sumber"
      color="error"
      variant="subtle"
      :actions="[{ label: 'Coba lagi', color: 'error', onClick: () => emit('refreshSources') }]"
    />
    <UAlert
      v-else-if="sourceStatus === 'success' && !hasAvailableSource"
      title="Anggota Sumber Belum Tersedia"
      description="Sumber pemindahbukuan harus memiliki nomor anggota."
      color="info"
      variant="subtle"
    />
    <UAlert
      v-if="balanceError && balanceEnabled"
      role="alert"
      title="Gagal Memuat Saldo Sumber"
      color="error"
      variant="subtle"
      :actions="[{ label: 'Coba lagi', color: 'error', onClick: () => emit('refreshBalance') }]"
    />
    <template v-else-if="sourceMember">
      <p class="text-sm text-muted">
        {{ shareMode ? "Saham tersedia" : "Saldo tabungan tersedia" }}
      </p>
      <USkeleton v-if="balanceEnabled && balanceStatus === 'pending'" class="h-6 w-32" />
      <p v-else aria-live="polite" class="text-lg font-semibold tabular-nums">
        {{ formattedBalance }}
      </p>
    </template>
  </div>
</template>
