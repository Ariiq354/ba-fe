<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { SahamSchema } from "../model";
import InputRupiah from "~/components/input/InputRupiah.vue";
import { apiFetch } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { extractErrorMessage } from "~/utils/error";
import { sahamSchema } from "../model";
import HargaSahamRealtime from "./HargaSahamRealtime.vue";

const { refresh } = defineProps<{
  refresh: () => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();
const formId = useId();
const state = reactive<Partial<SahamSchema>>({ hargaJual: undefined });
const isLoading = shallowRef(false);

async function onSubmit(event: FormSubmitEvent<SahamSchema>) {
  if (isLoading.value) return;
  isLoading.value = true;

  try {
    await apiFetch("/api/v1/master-saham", {
      method: "POST",
      body: event.data,
    });
  } catch (error) {
    useToastError(
      "Gagal Menyimpan Harga Saham",
      extractErrorMessage(error, "Harga saham gagal disimpan. Silakan coba lagi."),
    );
    isLoading.value = false;
    return;
  }

  useToastSuccess("Harga Saham Berhasil Ditambahkan", "Harga terbaru siap digunakan.");
  emit("close");
  await runSafeRefresh(refresh);
}
</script>

<template>
  <UModal
    title="Tambah Harga Saham"
    description="Harga terbaru yang berlaku dan tercatat dalam riwayat."
    :dismissible="!isLoading"
    :close="isLoading ? false : { onClick: () => emit('close') }"
  >
    <template #body>
      <HargaSahamRealtime class="mb-4 rounded-lg border border-default p-4" />
      <UForm
        :id="formId"
        :schema="sahamSchema"
        :state="state"
        :disabled="isLoading"
        class="space-y-4"
        @submit="onSubmit"
      >
        <UFormField label="Harga Jual per Saham" name="hargaJual" required>
          <InputRupiah v-model="state.hargaJual" />
        </UFormField>
      </UForm>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" :disabled="isLoading" @click="emit('close')">
          Batal
        </UButton>
        <UButton type="submit" :form="formId" icon="i-tabler-check" :loading="isLoading">
          Simpan
        </UButton>
      </div>
    </template>
  </UModal>
</template>
