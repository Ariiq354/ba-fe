<script setup lang="ts">
import { apiFetch } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { extractErrorMessage } from "~/utils/error";

const { path, body, refresh, title, description } = defineProps<{
  path: string;
  body: object;
  refresh: () => Promise<void>;
  title: string;
  description: string;
}>();

const emit = defineEmits<{ close: [confirmed?: boolean] }>();

const loading = shallowRef(false);

async function onConfirm() {
  if (loading.value) return;
  loading.value = true;
  try {
    await apiFetch(path, {
      method: "DELETE",
      body,
    });
  } catch (error) {
    useToastError(
      "Gagal Memproses",
      extractErrorMessage(error, "Terjadi kesalahan dalam memproses data."),
    );
    loading.value = false;
    return;
  }

  useToastSuccess("Berhasil Hapus Data", "Data yang dipilih telah dihapus.");
  emit("close", true);
  await runSafeRefresh(refresh);
}
</script>

<template>
  <UModal
    :title="title"
    :dismissible="!loading"
    :close="loading ? false : { onClick: () => emit('close', false) }"
    :ui="{ body: 'sm:max-w-lg' }"
  >
    <template #body>
      <div class="flex items-center gap-4 text-sm text-toned">
        <UIcon
          name="i-tabler-alert-triangle"
          size="36"
          class="shrink-0 text-error"
          aria-hidden="true"
        />
        <p>{{ description }}</p>
      </div>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          icon="i-tabler-x"
          :disabled="loading"
          variant="ghost"
          color="neutral"
          @click="emit('close', false)"
        >
          Batal
        </UButton>
        <UButton icon="i-tabler-check" :loading="loading" color="error" @click="onConfirm">
          Hapus
        </UButton>
      </div>
    </template>
  </UModal>
</template>
