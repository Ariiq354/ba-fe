<script setup lang="ts">
const {
  disabled,
  loading,
  placeholder,
  autocomplete = "current-password",
  enterkeyhint,
} = defineProps<{
  disabled?: boolean;
  loading?: boolean;
  placeholder?: string;
  autocomplete?: "current-password" | "new-password" | "off";
  enterkeyhint?: "enter" | "done" | "go" | "next" | "previous" | "search" | "send";
}>();

const inputId = useId();
const show = shallowRef(false);
const password = defineModel<string>();
</script>

<template>
  <UInput
    :id="inputId"
    v-model="password"
    :placeholder="placeholder"
    :type="show ? 'text' : 'password'"
    :autocomplete="autocomplete"
    :enterkeyhint="enterkeyhint"
    :ui="{ trailing: 'pe-1' }"
    :disabled="disabled"
    :loading="loading"
    class="w-full"
  >
    <template #trailing>
      <UButton
        type="button"
        color="neutral"
        variant="link"
        size="sm"
        :icon="show ? 'i-tabler-eye-off' : 'i-tabler-eye'"
        :aria-label="show ? 'Sembunyikan password' : 'Tampilkan password'"
        :aria-pressed="show"
        :aria-controls="inputId"
        @click="show = !show"
      />
    </template>
  </UInput>
</template>
