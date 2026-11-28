<script setup lang="ts">
import LoginContainer from "~/features/auth/LoginContainer.vue";

definePageMeta({
  layout: "auth",
});
useHead({
  title: "Masuk",
});
</script>

<template>
  <LoginContainer />
</template>
