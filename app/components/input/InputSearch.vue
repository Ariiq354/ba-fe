<script setup lang="ts">
const searchModel = defineModel<string>({ default: "" });
const inputValue = shallowRef(searchModel.value);

const updateDebounced = useDebounceFn((value: string) => {
  searchModel.value = value;
}, 500);

watch(searchModel, (value) => {
  if (value !== inputValue.value) {
    updateDebounced.cancel();
    inputValue.value = value;
  }
});

function onUpdate(value: string) {
  inputValue.value = value;
  void updateDebounced(value);
}
</script>

<template>
  <UInput
    type="search"
    enterkeyhint="search"
    autocorrect="off"
    autocapitalize="none"
    spellcheck="false"
    :model-value="inputValue"
    class="flex-5"
    leading-icon="i-tabler-search"
    placeholder="Cari..."
    @update:model-value="onUpdate"
  />
</template>
