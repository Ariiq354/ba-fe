<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { ChangePasswordSchema } from "../model";
import InputPassword from "~/components/input/InputPassword.vue";
import { useToastError, useToastSuccess } from "~/composables/toast";
import { authClient } from "~/utils/auth";
import { changePasswordSchema } from "../model";

const emit = defineEmits<{ close: [] }>();
const formId = useId();
const isLoading = shallowRef(false);
const state = reactive<Partial<ChangePasswordSchema>>({
  oldPassword: undefined,
  newPassword: undefined,
  confirmPassword: undefined,
});

async function onSubmit(event: FormSubmitEvent<ChangePasswordSchema>) {
  if (isLoading.value) return;
  isLoading.value = true;
  try {
    const { error } = await authClient.changePassword({
      currentPassword: event.data.oldPassword,
      newPassword: event.data.newPassword,
    });

    if (error) {
      if (error.code === "INVALID_PASSWORD") {
        useToastError("Gagal", "Password lama yang Anda masukkan salah.");
      } else {
        useToastError("Gagal", "Password gagal diubah. Silakan coba lagi.");
      }
      return;
    }

    useToastSuccess("Berhasil", "Password Anda berhasil diubah");
    emit("close");
  } catch {
    useToastError("Gagal", "Password gagal diubah. Silakan coba lagi.");
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <UModal
    title="Ubah Password"
    description="Masukkan password lama dan password baru Anda."
    :dismissible="!isLoading"
    :close="isLoading ? false : { onClick: () => emit('close') }"
  >
    <template #body>
      <UForm
        :id="formId"
        :schema="changePasswordSchema"
        :state="state"
        :disabled="isLoading"
        class="space-y-4"
        @submit="onSubmit"
      >
        <UFormField label="Password Lama" name="oldPassword" required>
          <InputPassword
            v-model="state.oldPassword"
            autocomplete="current-password"
            enterkeyhint="next"
          />
        </UFormField>

        <UFormField label="Password Baru" name="newPassword" required>
          <InputPassword
            v-model="state.newPassword"
            autocomplete="new-password"
            enterkeyhint="next"
          />
        </UFormField>

        <UFormField label="Konfirmasi Password Baru" name="confirmPassword" required>
          <InputPassword
            v-model="state.confirmPassword"
            autocomplete="new-password"
            enterkeyhint="done"
          />
        </UFormField>
      </UForm>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          color="neutral"
          icon="i-tabler-x"
          variant="ghost"
          :disabled="isLoading"
          @click="emit('close')"
        >
          Batal
        </UButton>
        <UButton type="submit" :form="formId" icon="i-tabler-check" :loading="isLoading">
          Simpan
        </UButton>
      </div>
    </template>
  </UModal>
</template>
