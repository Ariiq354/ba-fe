<script setup lang="ts">
import { id } from "@nuxt/ui/locale";

useHead({
  htmlAttrs: {
    lang: "id",
  },
  titleTemplate: (title) => (title ? `${title} · Berkah Amanah` : "Berkah Amanah"),
});
</script>

<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtAnnouncer />
    <NuxtLoadingIndicator color="blue" :height="5" />
    <UApp :locale="id">
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </UApp>
  </div>
</template>
