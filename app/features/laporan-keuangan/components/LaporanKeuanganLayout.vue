<script setup lang="ts">
const { title, error } = defineProps<{
  title: string;
  error?: unknown;
}>();

const emit = defineEmits<{ retry: [] }>();
const tahun = defineModel<number>("tahun", { required: true });

function updateTahun(value: number) {
  if (Number.isInteger(value) && value >= 1 && value <= 9999) {
    tahun.value = value;
  }
}
</script>

<template>
  <div class="min-w-0 space-y-6">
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
    <UCard>
      <UAlert
        v-if="error"
        role="alert"
        :title="`Gagal Memuat ${title}`"
        description="Data laporan belum dapat dimuat. Silakan coba lagi."
        color="error"
        variant="subtle"
        icon="i-tabler-alert-circle"
        :actions="[
          { label: 'Coba lagi', color: 'error', variant: 'outline', onClick: () => emit('retry') },
        ]"
      />
      <slot v-else />
    </UCard>
  </div>
</template>
