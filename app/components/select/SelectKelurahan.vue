<script setup lang="ts">
import SelectWilayah from "./SelectWilayah.vue";

defineProps<{
  idKecamatan?: string;
  disabled?: boolean;
}>();

const selectedKelurahan = defineModel<string>();
</script>

<template>
  <SelectWilayah
    v-model="selectedKelurahan"
    endpoint="/api/v1/wilayah/desa-kelurahan"
    cache-prefix="kelurahan"
    parent-param="idKecamatan"
    :parent-id="idKecamatan"
    label-key="desaKelurahan"
    placeholder="Pilih Desa / Kelurahan"
    :disabled="disabled"
  />
</template>
