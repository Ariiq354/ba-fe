<script setup lang="ts">
import SelectWilayah from "./SelectWilayah.vue";

defineProps<{
  idKota?: string;
  disabled?: boolean;
}>();

const selectedKecamatan = defineModel<string>();
</script>

<template>
  <SelectWilayah
    v-model="selectedKecamatan"
    endpoint="/api/v1/wilayah/kecamatan"
    cache-prefix="kecamatan"
    parent-param="idKabupatenKota"
    :parent-id="idKota"
    label-key="kecamatan"
    placeholder="Pilih Kecamatan"
    :disabled="disabled"
  />
</template>
