<script setup lang="ts">
defineProps<{
  disabled?: boolean;
  loading?: boolean;
  placeholder?: string;
}>();
const inputId = useId();
const show = ref(false);
const password = defineModel<string>();
</script>

<template>
  <UInput
    :id="inputId"
    v-model="password"
    :placeholder
    :type="show ? 'text' : 'password'"
    :ui="{ trailing: 'pe-1' }"
    :disabled
    :loading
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
        @click="
          () => {
            show = !show;
          }
        "
      />
    </template>
  </UInput>
</template>

<style>
::-ms-reveal {
  display: none;
}
</style>
