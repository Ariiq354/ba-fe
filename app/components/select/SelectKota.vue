<script setup lang="ts">
import SelectWilayah from "./SelectWilayah.vue";

defineProps<{
  idProvinsi?: string;
  disabled?: boolean;
}>();

const selectedKota = defineModel<string>();
</script>

<template>
  <SelectWilayah
    v-model="selectedKota"
    endpoint="/api/v1/wilayah/kabupaten-kota"
    cache-prefix="kota"
    parent-param="idProvinsi"
    :parent-id="idProvinsi"
    label-key="kabupatenKota"
    placeholder="Pilih Kota / Kabupaten"
    :disabled="disabled"
  />
</template>
