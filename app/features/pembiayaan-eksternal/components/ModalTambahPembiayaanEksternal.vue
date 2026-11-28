<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { TambahPembiayaanEksternal } from "../model";
import InputRupiah from "~/components/input/InputRupiah.vue";
import { apiFetch } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { getJakartaDate } from "~/utils/date";
import { extractErrorMessage } from "~/utils/error";
import { pembiayaanEksternalSchema } from "../model";

const { refresh } = defineProps<{ refresh: () => Promise<void> }>();
const emit = defineEmits<{ close: [] }>();

const formId = useId();
const isLoading = shallowRef(false);
const today = getJakartaDate();
const state = reactive({
  tanggalPembiayaan: today,
  jumlahPokok: undefined as number | undefined,
  jumlahMargin: 0 as number | undefined,
  jangkaWaktuBulan: undefined as number | undefined,
  tujuan: "",
});

async function onSubmit(event: FormSubmitEvent<TambahPembiayaanEksternal>) {
  if (isLoading.value) return;
  isLoading.value = true;
  try {
    await apiFetch("/api/v1/pembiayaan-eksternal", {
      method: "POST",
      retry: 0,
      body: event.data,
    });
  } catch (error) {
    useToastError(
      "Gagal Menyimpan Pembiayaan",
      extractErrorMessage(error, "Pembiayaan gagal disimpan."),
    );
    isLoading.value = false;
    return;
  }
  useToastSuccess("Pembiayaan Berhasil Dibukukan", "Pembiayaan dan jurnal telah dicatat.");
  emit("close");
  runSafeRefresh(refresh);
}
</script>

<template>
  <UModal
    title="Tambah Pembiayaan Eksternal"
    description="Langsung dibukukan dan tidak dapat diubah."
    :ui="{ content: 'sm:max-w-2xl' }"
    :dismissible="!isLoading"
    :close="isLoading ? false : { onClick: () => emit('close') }"
  >
    <template #body>
      <UForm
        :id="formId"
        :schema="pembiayaanEksternalSchema"
        :state="state"
        :disabled="isLoading"
        class="space-y-5"
        @submit="onSubmit"
      >
        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField label="Tanggal Pembiayaan" name="tanggalPembiayaan" required>
            <UInput
              v-model="state.tanggalPembiayaan"
              type="date"
              min="0001-01-01"
              :max="today"
              class="w-full"
            />
          </UFormField>
          <UFormField label="Jumlah Pokok" name="jumlahPokok" required>
            <InputRupiah v-model="state.jumlahPokok" />
          </UFormField>
          <UFormField label="Jumlah Margin" name="jumlahMargin" required>
            <InputRupiah v-model="state.jumlahMargin" :min="0" />
          </UFormField>
          <UFormField label="Tenor (Bulan)" name="jangkaWaktuBulan" required>
            <UInputNumber
              v-model="state.jangkaWaktuBulan"
              :min="1"
              :max="1200"
              :step="1"
              disable-wheel-change
              class="w-full"
            />
          </UFormField>
        </div>
        <UFormField label="Tujuan" name="tujuan" required>
          <UTextarea v-model="state.tujuan" class="w-full" />
        </UFormField>
      </UForm>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-3">
        <UButton color="neutral" variant="outline" :disabled="isLoading" @click="emit('close')">
          Batal
        </UButton>
        <UButton type="submit" :form="formId" :loading="isLoading">Simpan</UButton>
      </div>
    </template>
  </UModal>
</template>
