<script setup lang="ts">
import { useApi } from "~/composables/fetch";

interface WilayahResponse {
  data: Record<string, string>[];
}

const { endpoint, cachePrefix, parentParam, parentId, labelKey, placeholder, disabled } =
  defineProps<{
    endpoint: string;
    cachePrefix: string;
    parentParam: string;
    parentId?: string;
    labelKey: string;
    placeholder: string;
    disabled?: boolean;
  }>();

const selected = defineModel<string>();

const { data, status, execute } = useApi<WilayahResponse>(() => endpoint, {
  key: computed(() => `${cachePrefix}-options-${parentId ?? ""}`),
  query: computed(() => ({ [parentParam]: parentId })),
  immediate: Boolean(parentId),
  watch: false,
  getCachedData: (key, nuxtApp, ctx) => {
    if (ctx.cause === "refresh:manual" || ctx.cause === "refresh:hook") return undefined;
    return nuxtApp.payload.data[key] ?? nuxtApp.static.data[key];
  },
});

watch(
  () => parentId,
  (newVal, oldVal) => {
    if (oldVal !== undefined && newVal !== oldVal) {
      selected.value = undefined;
    }
    if (newVal && newVal !== oldVal) {
      void execute();
    }
  },
);
</script>

<template>
  <USelectMenu
    v-model="selected"
    :items="data?.data ?? []"
    :label-key="labelKey"
    value-key="id"
    :disabled="disabled || !parentId || status === 'pending'"
    :loading="status === 'pending'"
    :placeholder="placeholder"
  />
</template>
