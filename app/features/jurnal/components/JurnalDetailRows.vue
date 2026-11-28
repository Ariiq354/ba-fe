<script setup lang="ts">
import type { JurnalFormRow } from "../model";
import InputRupiah from "~/components/input/InputRupiah.vue";
import { formatRupiah } from "~/utils/format";
import { getJurnalTotals } from "../model";

const {
  details,
  akunOptions,
  akunLoading,
  accountsReady,
  disabled = false,
} = defineProps<{
  details: JurnalFormRow[];
  akunOptions: { label: string; value: number }[];
  akunLoading: boolean;
  accountsReady: boolean;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  addRow: [];
  removeRow: [index: number];
}>();

const totals = computed(() => getJurnalTotals(details));
const isBalanced = computed(
  () => totals.value.debit > 0 && totals.value.debit === totals.value.kredit,
);
const balanceLabel = computed(() => {
  if (isBalanced.value) return "Seimbang";
  if (totals.value.debit === totals.value.kredit) return "Total harus lebih dari nol";
  return `Selisih ${formatRupiah(Math.abs(totals.value.debit - totals.value.kredit))}`;
});
</script>

<template>
  <div class="space-y-5">
    <UFormField label="Rincian Akun" name="details" required>
      <div class="space-y-3">
        <fieldset
          v-for="(detail, index) in details"
          :key="detail.key"
          class="grid grid-cols-2 gap-3 border-t border-default pt-4 first:border-t-0 first:pt-0 sm:grid-cols-12"
        >
          <legend class="sr-only">Baris {{ index + 1 }}</legend>
          <UFormField
            :label="`Akun ${index + 1}`"
            :name="`details.${index}.akunId`"
            class="col-span-2 sm:col-span-5"
            required
          >
            <USelectMenu
              v-model="detail.akunId"
              :items="akunOptions"
              value-key="value"
              placeholder="Pilih akun aktif"
              :loading="akunLoading"
              :disabled="!accountsReady || disabled"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Debit" :name="`details.${index}.debit`" class="sm:col-span-3" required>
            <InputRupiah v-model="detail.debit" :min="0" :disabled="disabled" />
          </UFormField>
          <UFormField
            label="Kredit"
            :name="`details.${index}.kredit`"
            class="sm:col-span-3"
            required
          >
            <InputRupiah v-model="detail.kredit" :min="0" :disabled="disabled" />
          </UFormField>
          <div class="col-span-2 flex items-end justify-end sm:col-span-1">
            <UButton
              icon="i-tabler-trash"
              color="error"
              variant="ghost"
              :aria-label="`Hapus baris ${index + 1}`"
              :disabled="disabled || details.length <= 2"
              @click="emit('removeRow', index)"
            />
          </div>
        </fieldset>
        <UButton
          icon="i-tabler-plus"
          color="neutral"
          variant="outline"
          :disabled="disabled"
          @click="emit('addRow')"
        >
          Tambah Baris
        </UButton>
      </div>
    </UFormField>

    <div class="space-y-3 border-t border-default pt-4" aria-live="polite">
      <div class="grid grid-cols-2 gap-3">
        <div>
          <p class="text-sm text-muted">Total Debit</p>
          <p class="font-semibold text-highlighted tabular-nums">
            {{ formatRupiah(totals.debit) }}
          </p>
        </div>
        <div>
          <p class="text-sm text-muted">Total Kredit</p>
          <p class="font-semibold text-highlighted tabular-nums">
            {{ formatRupiah(totals.kredit) }}
          </p>
        </div>
      </div>
      <UBadge :color="isBalanced ? 'success' : 'warning'" variant="subtle" class="tabular-nums">
        {{ balanceLabel }}
      </UBadge>
    </div>
  </div>
</template>
