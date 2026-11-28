<script setup lang="ts">
import { useToastError } from "~/composables/toast";
import { useAnggotaOptions, useCurrentActor } from "~/composables/useActorAnggota";
import { authClient } from "~/utils/auth";
import { extractErrorMessage } from "~/utils/error";

const emit = defineEmits<{ close: [] }>();
const formId = useId();
const { actorId } = useCurrentActor();
const isLoading = shallowRef(false);
const state = reactive({
  userId: undefined as number | undefined,
});

const { data, status, error, refresh } = useAnggotaOptions();
const options = computed(() =>
  (data.value?.data ?? [])
    .filter((user) => user.id !== actorId.value)
    .map((user) => ({
      value: user.id,
      label: user.name,
      description: [user.noAnggota, user.namaKelompok].filter(Boolean).join(" · "),
    })),
);

async function onSubmit() {
  if (isLoading.value || !state.userId || status.value !== "success") return;
  isLoading.value = true;
  try {
    const { error: impersonateError } = await authClient.admin.impersonateUser({
      userId: String(state.userId),
    });
    if (impersonateError) {
      throw new Error(impersonateError.message || "Gagal melakukan impersonate.");
    }
    await navigateTo("/dashboard", { external: true, replace: true });
  } catch (err) {
    useToastError("Impersonate Gagal", extractErrorMessage(err, "Silakan coba lagi."));
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <UModal
    title="Masuk sebagai pengguna"
    :dismissible="!isLoading"
    :close="isLoading ? false : { onClick: () => emit('close') }"
  >
    <template #body>
      <UForm :id="formId" :state="state" :disabled="isLoading" class="space-y-4" @submit="onSubmit">
        <UFormField label="Pengguna" name="userId" required>
          <USelectMenu
            v-model="state.userId"
            :items="options"
            value-key="value"
            :filter-fields="['label', 'description']"
            :search-input="{ placeholder: 'Cari nama atau nomor anggota...' }"
            :loading="status === 'pending'"
            :disabled="isLoading || status !== 'success'"
            placeholder="Pilih pengguna"
            virtualize
            class="w-full"
          >
            <template #empty>Tidak ada pengguna yang sesuai.</template>
          </USelectMenu>
        </UFormField>
        <UAlert
          v-if="error"
          role="alert"
          title="Gagal Memuat Pengguna"
          color="error"
          variant="subtle"
          :actions="[{ label: 'Coba lagi', color: 'error', onClick: () => refresh() }]"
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
          icon="i-tabler-user-share"
          :loading="isLoading"
          :disabled="!state.userId || status !== 'success'"
        >
          Masuk
        </UButton>
      </div>
    </template>
  </UModal>
</template>
