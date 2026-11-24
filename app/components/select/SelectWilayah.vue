<script setup lang="ts">
import { useApi } from "~/composables/fetch";

interface WilayahResponse {
  data: Record<string, string>[];
}

const props = defineProps<{
  endpoint: string;
  cachePrefix: string;
  parentParam: string;
  parentId?: string;
  labelKey: string;
  placeholder: string;
  disabled?: boolean;
}>();

const selected = defineModel<string>();

const nuxtApp = useNuxtApp();
const { data, status, execute } = useApi<WilayahResponse>(props.endpoint, {
  key: computed(() => `${props.cachePrefix}-options-${props.parentId ?? ""}`),
  query: computed(() => ({ [props.parentParam]: props.parentId })),
  immediate: Boolean(props.parentId),
  watch: false,
  getCachedData: (key) => {
    return nuxtApp.payload.data[key] || nuxtApp.static.data[key];
  },
});

watch(
  () => props.parentId,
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
