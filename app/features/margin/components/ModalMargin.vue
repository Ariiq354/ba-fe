<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { Margin, MarginSchema } from "../model";
import InputRupiah from "~/components/input/InputRupiah.vue";
import { apiFetch } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { extractErrorMessage } from "~/utils/error";
import { MAX_INT32 } from "~/utils/validation";
import { initMarginFormdata, jaminanOptions, marginSchema } from "../model";

const { margin, refresh } = defineProps<{
  margin?: Margin;
  refresh: () => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();
const formId = useId();
const state = reactive({ ...initMarginFormdata, ...margin });
const isLoading = shallowRef(false);
const form = useTemplateRef("form");
let previousMaxNominal = state.maxNominal ?? undefined;

const isUnlimited = computed(() => state.maxNominal === null);

function toggleUnlimited(value: boolean | "indeterminate") {
  const checked = value === true;
  if (checked === isUnlimited.value) return;
  if (checked) {
    previousMaxNominal = state.maxNominal ?? undefined;
    state.maxNominal = null;
  } else {
    state.maxNominal = previousMaxNominal;
  }
  form.value?.clear("maxNominal");
}

async function onSubmit(event: FormSubmitEvent<MarginSchema>) {
  if (isLoading.value) return;
  isLoading.value = true;

  try {
    await apiFetch(margin ? `/api/v1/master-margin/${margin.id}` : "/api/v1/master-margin", {
      method: margin ? "PATCH" : "POST",
      body: event.data,
    });
  } catch (error) {
    useToastError(
      "Gagal Menyimpan Margin",
      extractErrorMessage(error, "Margin gagal disimpan. Silakan coba lagi."),
    );
    isLoading.value = false;
    return;
  }

  useToastSuccess(
    margin ? "Margin Berhasil Diperbarui" : "Margin Berhasil Ditambahkan",
    "Ketentuan margin telah disimpan.",
  );
  emit("close");
  await runSafeRefresh(refresh);
}
</script>

<template>
  <UModal
    :title="margin ? 'Edit Margin' : 'Tambah Margin'"
    description="Atur rentang nominal dan ketentuan margin pembiayaan."
    :dismissible="!isLoading"
    :close="isLoading ? false : { onClick: () => emit('close') }"
  >
    <template #body>
      <UForm
        :id="formId"
        ref="form"
        :schema="marginSchema"
        :state="state"
        :disabled="isLoading"
        class="space-y-5"
        @submit="onSubmit"
      >
        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField label="Nominal minimum" name="minNominal" required>
            <InputRupiah v-model="state.minNominal" :min="0" />
          </UFormField>
          <div class="space-y-2">
            <UFormField label="Nominal maksimum" name="maxNominal" :required="!isUnlimited">
              <InputRupiah
                :model-value="state.maxNominal ?? undefined"
                :min="0"
                :disabled="isLoading || isUnlimited"
                :placeholder="isUnlimited ? 'Seterusnya' : 'Rp 0'"
                @update:model-value="state.maxNominal = $event"
              />
            </UFormField>
            <UCheckbox
              :model-value="isUnlimited"
              label="Tanpa batas maksimum"
              @update:model-value="toggleUnlimited"
            />
          </div>
        </div>

        <USeparator />

        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField label="Margin per tahun (%)" name="persenMarginTahun" required>
            <UInputNumber
              v-model="state.persenMarginTahun"
              :min="0"
              :max="MAX_INT32"
              :step="1"
              :increment="false"
              :decrement="false"
              locale="id-ID"
              placeholder="0"
              disable-wheel-change
              class="w-full"
            />
          </UFormField>
          <UFormField label="Biaya akad" name="biayaAkad" required>
            <InputRupiah v-model="state.biayaAkad" :min="0" />
          </UFormField>
        </div>

        <UFormField label="Jaminan" name="jaminan" required>
          <URadioGroup v-model="state.jaminan" :items="jaminanOptions" orientation="horizontal" />
        </UFormField>
      </UForm>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" :disabled="isLoading" @click="emit('close')">
          Batal
        </UButton>
        <UButton type="submit" :form="formId" :loading="isLoading">Simpan</UButton>
      </div>
    </template>
  </UModal>
</template>
