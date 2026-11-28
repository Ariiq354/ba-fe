<script setup lang="ts">
const {
  title,
  description,
  wide = false,
} = defineProps<{
  title: string;
  description: string;
  wide?: boolean;
}>();

const bodyClass = computed(() =>
  wide
    ? "p-0 sm:p-0 grid md:grid-cols-2 max-w-sm md:max-w-6xl"
    : "p-0 sm:p-0 grid md:grid-cols-2 max-w-sm md:max-w-4xl",
);
</script>

<template>
  <UCard :ui="{ body: bodyClass }">
    <div class="flex flex-col items-center justify-center space-y-8 p-4 md:p-8">
      <div class="text-center">
        <NuxtImg
          src="/logo.webp"
          alt="Logo Berkah Amanah"
          width="96"
          height="96"
          class="mx-auto size-24"
        />

        <h1 class="mt-4 text-2xl font-bold">{{ title }}</h1>

        <p class="text-sm text-muted">{{ description }}</p>
      </div>
      <slot />
    </div>

    <div class="relative hidden bg-muted md:block">
      <NuxtImg
        src="/vertical.webp"
        alt=""
        width="1024"
        height="1535"
        fetchpriority="high"
        class="h-full w-full object-cover"
      />
    </div>
  </UCard>
</template>
