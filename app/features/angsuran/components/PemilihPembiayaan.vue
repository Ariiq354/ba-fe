<script setup lang="ts">
import type { PembiayaanOption } from "~/features/pembiayaan/model";

const {
  options,
  loading = false,
  disabled = false,
} = defineProps<{
  options: PembiayaanOption[];
  loading?: boolean;
  disabled?: boolean;
}>();

const selectedId = defineModel<number>();
const searchTerm = shallowRef("");
const items = computed(() =>
  options.map((item) => ({
    label: item.tujuan,
    value: item.id,
  })),
);
watch(
  () => options,
  () => {
    searchTerm.value = "";
  },
);
</script>

<template>
  <USelectMenu
    v-model="selectedId"
    v-model:search-term="searchTerm"
    :items="items"
    value-key="value"
    placeholder="Pilih pembiayaan"
    :search-input="{ placeholder: 'Cari tujuan pembiayaan...' }"
    :loading="loading"
    :disabled="disabled || loading"
    :ui="{ content: 'min-w-72' }"
    class="w-full"
  >
    <template #empty>Tidak ada pembiayaan yang dapat diangsur</template>
  </USelectMenu>
</template>
