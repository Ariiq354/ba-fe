<script setup lang="ts">
import SimpananContainer from "~/features/simpanan/SimpananContainer.vue";

definePageMeta({
  layout: { name: "default", props: { title: "Simpanan" } },
});
useHead({ title: "Simpanan" });
</script>

<template>
  <SimpananContainer />
</template>
