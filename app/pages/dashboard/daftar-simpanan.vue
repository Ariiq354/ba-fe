<script setup lang="ts">
import DaftarSimpananContainer from "~/features/simpanan/DaftarSimpananContainer.vue";

definePageMeta({
  layout: { name: "default", props: { title: "Daftar Simpanan" } },
});
useHead({ title: "Daftar Simpanan" });
</script>

<template>
  <DaftarSimpananContainer />
</template>
