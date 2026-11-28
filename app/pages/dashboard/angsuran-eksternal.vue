<script setup lang="ts">
import AngsuranEksternalContainer from "~/features/angsuran-eksternal/AngsuranEksternalContainer.vue";

definePageMeta({
  layout: { name: "default", props: { title: "Angsuran Eksternal" } },
});
useHead({ title: "Angsuran Eksternal" });
</script>

<template>
  <AngsuranEksternalContainer />
</template>
