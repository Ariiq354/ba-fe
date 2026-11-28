<script setup lang="ts">
import DashboardSidebar from "~/components/dashboard/DashboardSidebar.vue";
</script>

<template>
  <UDashboardGroup>
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-default focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-highlighted focus:shadow-lg focus:ring-2 focus:ring-primary"
    >
      Lewati ke konten utama
    </a>
    <DashboardSidebar />
    <slot />
  </UDashboardGroup>
</template>
