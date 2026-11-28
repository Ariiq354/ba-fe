<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { JurnalSchema } from "../model";
import { apiFetch } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { useAkunOptions } from "~/features/akun/useAkunOptions";
import { extractErrorMessage } from "~/utils/error";
import { initJurnalFormdata, jurnalSchema } from "../model";
import JurnalDetailRows from "./JurnalDetailRows.vue";

const { refresh } = defineProps<{ refresh: () => Promise<void> }>();
const emit = defineEmits<{ close: [] }>();
const formId = useId();
const state = reactive(initJurnalFormdata());
const isLoading = shallowRef(false);
let nextRowKey = 2;

const {
  data: accounts,
  status: akunStatus,
  error: akunError,
  refresh: refreshAkun,
} = useAkunOptions();

const akunOptions = computed(() =>
  (accounts.value ?? [])
    .filter((account) => account.isActive)
    .map((account) => ({
      label: `${account.kodeAkun} · ${account.namaAkun}`,
      value: account.id,
    })),
);
const accountsReady = computed(() => akunStatus.value === "success" && !!akunOptions.value.length);

function addRow() {
  state.details.push({ key: nextRowKey++, akunId: undefined, debit: 0, kredit: 0 });
}

function removeRow(index: number) {
  if (state.details.length <= 2) return;
  state.details.splice(index, 1);
}

async function onSubmit(event: FormSubmitEvent<JurnalSchema>) {
  if (isLoading.value || !accountsReady.value) return;
  isLoading.value = true;
  try {
    await apiFetch("/api/v1/jurnal", {
      method: "POST",
      body: event.data,
    });
  } catch (error) {
    useToastError(
      "Gagal Menyimpan Jurnal",
      extractErrorMessage(error, "Jurnal gagal disimpan. Silakan coba lagi."),
    );
    isLoading.value = false;
    return;
  }
  useToastSuccess("Jurnal Berhasil Ditambahkan", "Pencatatan debit dan kredit telah disimpan.");
  emit("close");
  await runSafeRefresh(refresh);
}
</script>

<template>
  <UModal
    title="Tambah Jurnal"
    :ui="{ content: 'sm:max-w-4xl' }"
    :dismissible="!isLoading"
    :close="isLoading ? false : { onClick: () => emit('close') }"
  >
    <template #body>
      <UForm
        :id="formId"
        :schema="jurnalSchema"
        :state="state"
        :disabled="isLoading"
        class="space-y-5"
        @submit="onSubmit"
      >
        <UFormField label="Tanggal Transaksi" name="tanggalTransaksi" required>
          <UInput v-model="state.tanggalTransaksi" type="date" min="0001-01-01" class="w-full" />
        </UFormField>
        <UFormField label="Keterangan" name="keterangan">
          <UTextarea
            v-model="state.keterangan"
            placeholder="Tambahkan keterangan (opsional)"
            :rows="2"
            :maxrows="4"
            autoresize
            class="w-full"
          />
        </UFormField>

        <UAlert
          v-if="akunError"
          role="alert"
          title="Gagal Memuat Akun"
          description="Daftar akun belum dapat dimuat. Silakan coba lagi."
          color="error"
          variant="subtle"
          :actions="[
            {
              label: 'Coba lagi',
              color: 'error',
              variant: 'outline',
              onClick: () => refreshAkun(),
            },
          ]"
        />
        <UAlert
          v-else-if="akunStatus === 'success' && !akunOptions.length"
          title="Belum Ada Akun Aktif"
          description="Tambahkan atau aktifkan akun di Master Akun sebelum mencatat jurnal."
          color="info"
          variant="subtle"
        />

        <JurnalDetailRows
          :details="state.details"
          :akun-options="akunOptions"
          :akun-loading="akunStatus === 'pending'"
          :accounts-ready="accountsReady"
          :disabled="isLoading"
          @add-row="addRow"
          @remove-row="removeRow"
        />
      </UForm>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" :disabled="isLoading" @click="emit('close')">
          Batal
        </UButton>
        <UButton
          type="submit"
          :form="formId"
          icon="i-tabler-check"
          :loading="isLoading"
          :disabled="!accountsReady"
        >
          Simpan
        </UButton>
      </div>
    </template>
  </UModal>
</template>
