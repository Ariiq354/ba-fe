<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { MasterInputTransaksi, MasterInputTransaksiSchema } from "../model";
import { apiFetch } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { useAkunOptions } from "~/features/akun/useAkunOptions";
import { extractErrorMessage } from "~/utils/error";
import {
  getMasterInputTransaksiChanges,
  initMasterInputTransaksiFormdata,
  masterInputTransaksiSchema,
} from "../model";

const { template, refresh } = defineProps<{
  template?: MasterInputTransaksi;
  refresh: () => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();
const formId = useId();
const state = reactive(initMasterInputTransaksiFormdata(template));
const isLoading = shallowRef(false);

const { data: akun, status: akunStatus, error: akunError, refresh: refreshAkun } = useAkunOptions();

const activeAccounts = computed(() => (akun.value ?? []).filter((account) => account.isActive));
const accountsReady = computed(
  () => akunStatus.value === "success" && !!activeAccounts.value.length,
);
const akunOptions = computed(() => {
  const options = activeAccounts.value.map((account) => ({
    label: `${account.kodeAkun} · ${account.namaAkun}`,
    value: account.id,
    disabled: false,
  }));
  if (template) {
    const storedAccounts = [
      {
        id: template.akunDebitId,
        kodeAkun: template.kodeAkunDebit,
        namaAkun: template.namaAkunDebit,
      },
      {
        id: template.akunKreditId,
        kodeAkun: template.kodeAkunKredit,
        namaAkun: template.namaAkunKredit,
      },
    ];
    for (const stored of storedAccounts) {
      if (options.some((option) => option.value === stored.id)) continue;
      const account = akun.value?.find((item) => item.id === stored.id) ?? stored;
      const suffix = akunStatus.value === "success" ? " (Nonaktif)" : "";
      options.push({
        label: `${account.kodeAkun} · ${account.namaAkun}${suffix}`,
        value: account.id,
        disabled: true,
      });
    }
  }
  return options;
});
const hasChanges = computed(
  () =>
    !template ||
    state.nama.trim() !== template.nama ||
    state.akunDebitId !== template.akunDebitId ||
    state.akunKreditId !== template.akunKreditId ||
    state.isActive !== template.isActive,
);

async function onSubmit(event: FormSubmitEvent<MasterInputTransaksiSchema>) {
  if (isLoading.value || (!template && !accountsReady.value) || !hasChanges.value) return;
  const body = template ? getMasterInputTransaksiChanges(event.data, template) : event.data;
  isLoading.value = true;
  try {
    await apiFetch(
      template ? `/api/v1/master-input-transaksi/${template.id}` : "/api/v1/master-input-transaksi",
      {
        method: template ? "PATCH" : "POST",
        body,
      },
    );
  } catch (error) {
    useToastError("Gagal Menyimpan Master Input", extractErrorMessage(error, "Silakan coba lagi."));
    isLoading.value = false;
    return;
  }
  useToastSuccess(
    template ? "Master Input Berhasil Diperbarui" : "Master Input Berhasil Ditambahkan",
    "Data telah disimpan.",
  );
  emit("close");
  await runSafeRefresh(refresh);
}
</script>

<template>
  <UModal
    :title="template ? 'Edit Master Input' : 'Tambah Master Input'"
    :dismissible="!isLoading"
    :close="isLoading ? false : { onClick: () => emit('close') }"
  >
    <template #body>
      <UForm
        :id="formId"
        :schema="masterInputTransaksiSchema"
        :state="state"
        :disabled="isLoading"
        class="space-y-4"
        @submit="onSubmit"
      >
        <UFormField label="Nama" name="nama" required>
          <UInput v-model="state.nama" placeholder="Nama transaksi" class="w-full" />
        </UFormField>
        <UAlert
          v-if="akunError"
          role="alert"
          title="Gagal Memuat Akun"
          description="Silakan coba lagi."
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
          v-else-if="akunStatus === 'success' && !activeAccounts.length"
          title="Belum Ada Akun Aktif"
          description="Aktifkan akun di Master Akun."
          color="info"
          variant="subtle"
        />
        <UFormField label="Akun Debit" name="akunDebitId" required>
          <USelectMenu
            v-model="state.akunDebitId"
            :items="akunOptions"
            value-key="value"
            placeholder="Pilih akun debit"
            :search-input="{ placeholder: 'Cari kode atau nama akun...' }"
            :loading="akunStatus === 'pending'"
            :disabled="!accountsReady || isLoading"
            class="w-full"
          />
        </UFormField>
        <UFormField label="Akun Kredit" name="akunKreditId" required>
          <USelectMenu
            v-model="state.akunKreditId"
            :items="akunOptions"
            value-key="value"
            placeholder="Pilih akun kredit"
            :search-input="{ placeholder: 'Cari kode atau nama akun...' }"
            :loading="akunStatus === 'pending'"
            :disabled="!accountsReady || isLoading"
            class="w-full"
          />
        </UFormField>
        <UFormField label="Status" name="isActive">
          <USwitch v-model="state.isActive" label="Aktif" />
        </UFormField>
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
          :disabled="(!template && !accountsReady) || !hasChanges"
        >
          Simpan
        </UButton>
      </div>
    </template>
  </UModal>
</template>
