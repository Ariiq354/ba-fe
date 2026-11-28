<script setup lang="ts">
import type { ReferensiShu } from "../model";
import { apiFetch } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { extractErrorMessage } from "~/utils/error";
import { isConflictError, SHU_LIST_KEY } from "../model";

const { referensi, refresh } = defineProps<{
  referensi: ReferensiShu;
  refresh: () => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();
const isLoading = shallowRef(false);
const canTransfer = computed(() => referensi.sudahDibagikan && !referensi.sudahDialihkan);

async function onConfirm() {
  if (isLoading.value || !canTransfer.value) return;
  isLoading.value = true;
  try {
    await apiFetch("/api/v1/shu/pengalihan", {
      method: "POST",
      body: { tahun: referensi.tahun },
    });
  } catch (error) {
    useToastError(
      "Gagal Mengalihkan SHU",
      extractErrorMessage(error, "SHU gagal dialihkan. Silakan coba lagi."),
    );
    if (isConflictError(error)) {
      emit("close");
      await runSafeRefresh(refresh);
      return;
    }
    isLoading.value = false;
    return;
  }
  useToastSuccess(
    "SHU Berhasil Dialihkan",
    `SHU ${referensi.tahun} telah masuk ke tabungan anggota.`,
  );
  clearNuxtData((key) => key === SHU_LIST_KEY || key.startsWith("simpanan-saldo-"));
  emit("close");
  await runSafeRefresh(refresh);
}
</script>

<template>
  <UModal
    title="Alihkan SHU ke Tabungan"
    :description="`Tahun ${referensi.tahun}`"
    :dismissible="!isLoading"
    :close="isLoading ? false : { onClick: () => emit('close') }"
  >
    <template #body>
      <p>Alihkan SHU {{ referensi.tahun }} seluruh anggota ke tabungan?</p>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" :disabled="isLoading" @click="emit('close')">
          Batal
        </UButton>
        <UButton :loading="isLoading" :disabled="!canTransfer" @click="onConfirm">
          Alihkan ke Tabungan
        </UButton>
      </div>
    </template>
  </UModal>
</template>
