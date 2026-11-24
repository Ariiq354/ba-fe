<script setup lang="ts">
import { getImageUrl } from "~/composables/fetch";

defineProps<{
  disabled: boolean;
  label?: string;
  description?: string;
  accept?: string;
}>();

const foto = defineModel<string | undefined>("foto", {
  required: true,
});

const file = defineModel<File | undefined | null>("file", {
  required: true,
});
</script>

<template>
  <div v-if="foto" class="group relative w-40">
    <NuxtImg
      :src="getImageUrl(foto)"
      :alt="label || 'Pratinjau foto'"
      class="ring-1 ring-muted rounded-lg object-cover object-center aspect-square w-40"
    />
    <UButton
      v-if="!disabled"
      icon="i-tabler-x"
      color="neutral"
      aria-label="Hapus foto"
      :ui="{ leadingIcon: 'size-4' }"
      class="absolute -inset-e-1.5 -top-1.5 rounded-full p-1 opacity-100 shadow-sm transition-opacity focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
      @click="
        () => {
          foto = undefined;
        }
      "
    />
  </div>
  <UFileUpload
    v-else
    v-model="file"
    :accept="accept"
    highlight
    color="neutral"
    icon="i-tabler-photo"
    :label="label"
    :description="description"
    class="aspect-square w-40"
    :disabled="disabled"
  />
</template>
