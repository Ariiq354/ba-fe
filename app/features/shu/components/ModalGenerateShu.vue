<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { GenerateShu, ReferensiShu } from "../model";
import InputRupiah from "~/components/input/InputRupiah.vue";
import { apiFetch } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { extractErrorMessage } from "~/utils/error";
import { formatRupiah } from "~/utils/format";
import { generateShuSchema, isConflictError, SHU_LIST_KEY } from "../model";

const { referensi, refresh } = defineProps<{
  referensi: ReferensiShu;
  refresh: () => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();
const formId = useId();
const isLoading = shallowRef(false);
const state = reactive({ totalShu: undefined as number | undefined });
const schema = computed(() => generateShuSchema(referensi.batasShu));
const canGenerate = computed(() => !referensi.sudahDibagikan && referensi.batasShu > 0);

async function onSubmit(event: FormSubmitEvent<GenerateShu>) {
  if (isLoading.value || !canGenerate.value) return;
  isLoading.value = true;
  try {
    await apiFetch("/api/v1/shu", {
      method: "POST",
      body: { tahun: referensi.tahun, totalShu: event.data.totalShu },
    });
  } catch (error) {
    useToastError(
      "Gagal Generate SHU",
      extractErrorMessage(error, "SHU gagal dibuat. Silakan coba lagi."),
    );
    if (isConflictError(error)) {
      emit("close");
      await runSafeRefresh(refresh);
      return;
    }
    isLoading.value = false;
    return;
  }
  useToastSuccess("SHU Berhasil Dibuat", `Pembagian SHU ${referensi.tahun} telah disimpan.`);
  clearNuxtData(SHU_LIST_KEY);
  emit("close");
  await runSafeRefresh(refresh);
}
</script>

<template>
  <UModal
    title="Generate SHU"
    :description="`SHU ${referensi.tahun} · Seluruh anggota`"
    :dismissible="!isLoading"
    :close="isLoading ? false : { onClick: () => emit('close') }"
  >
    <template #body>
      <div class="space-y-5">
        <dl class="grid grid-cols-2 gap-4">
          <div>
            <dt class="text-sm text-muted">Laba Tahun {{ referensi.tahun }}</dt>
            <dd class="font-medium tabular-nums">{{ formatRupiah(referensi.laba) }}</dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Batas SHU</dt>
            <dd class="font-medium tabular-nums">{{ formatRupiah(referensi.batasShu) }}</dd>
          </div>
        </dl>
        <UForm
          :id="formId"
          :schema="schema"
          :state="state"
          :disabled="isLoading"
          @submit="onSubmit"
        >
          <UFormField label="Total SHU" name="totalShu" required>
            <InputRupiah v-model="state.totalShu" :max="referensi.batasShu" />
          </UFormField>
        </UForm>
      </div>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" :disabled="isLoading" @click="emit('close')">
          Batal
        </UButton>
        <UButton type="submit" :form="formId" :loading="isLoading" :disabled="!canGenerate">
          Generate SHU
        </UButton>
      </div>
    </template>
  </UModal>
</template>
