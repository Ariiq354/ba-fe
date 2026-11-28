<script setup lang="ts">
import { MAX_INT32 } from "~/utils/validation";

const {
  min = 1,
  max = MAX_INT32,
  step = 1,
  placeholder = "Rp 0",
  disabled = false,
} = defineProps<{
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  disabled?: boolean;
}>();

const model = defineModel<number | undefined>();
</script>

<template>
  <UInputNumber
    v-model="model"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :increment="false"
    :decrement="false"
    :format-options="{ style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }"
    locale="id-ID"
    :placeholder="placeholder"
    disable-wheel-change
    class="w-full"
  />
</template>
