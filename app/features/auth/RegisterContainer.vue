<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { RegisterSchema } from "./model";
import InputPassword from "~/components/input/InputPassword.vue";
import SelectKelompok from "~/components/select/SelectKelompok.vue";
import { useToastError, useToastSuccess } from "~/composables/toast";
import { authClient } from "~/utils/auth";
import { extractErrorMessage } from "~/utils/error";
import { uploadFile } from "~/utils/upload";
import AuthCardLayout from "./components/AuthCardLayout.vue";
import { initRegisterFormdata, registerSchema } from "./model";

const state = reactive({ ...initRegisterFormdata });
const isLoading = shallowRef(false);
let uploadedAvatar: { file: File; key: string } | undefined;

async function onSubmit(event: FormSubmitEvent<RegisterSchema>) {
  if (isLoading.value) return;
  isLoading.value = true;
  try {
    const image =
      uploadedAvatar?.file === event.data.image
        ? uploadedAvatar.key
        : await uploadFile(event.data.image, "avatar");
    uploadedAvatar = { file: event.data.image, key: image };

    const { error } = await authClient.signUp.email({
      name: event.data.name,
      email: `${event.data.username}@auth.local`,
      username: event.data.username,
      password: event.data.password,
      idKelompok: event.data.idKelompok,
      noHp: event.data.noHp,
      image,
    });

    if (error) {
      const message =
        error.code === "USERNAME_IS_ALREADY_TAKEN"
          ? "Username sudah digunakan. Silakan gunakan username lain."
          : error.message || "Terjadi kesalahan. Silakan coba lagi beberapa saat lagi.";
      useToastError("Registrasi Gagal", message);
      return;
    }

    useToastSuccess(
      "Registrasi Berhasil",
      "Akun Anda telah berhasil dibuat. Silakan login untuk melanjutkan.",
    );
    await navigateTo("/");
  } catch (err: unknown) {
    useToastError(
      "Registrasi Gagal",
      extractErrorMessage(err, "Gagal mengunggah foto atau membuat akun. Silakan coba lagi."),
    );
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <AuthCardLayout
    title="Buat Akun Baru"
    description="Lengkapi data berikut untuk membuat akun baru."
    wide
  >
    <UForm
      :schema="registerSchema"
      :state="state"
      :disabled="isLoading"
      class="w-full space-y-6"
      @submit="onSubmit"
    >
      <UFormField label="Foto Profil" name="image" required>
        <UFileUpload
          :model-value="state.image"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          highlight
          color="neutral"
          icon="i-tabler-photo"
          label="Pilih foto profil"
          size="sm"
          class="aspect-square w-32"
          :ui="{ base: 'p-2', wrapper: 'p-2' }"
          :disabled="isLoading"
          @update:model-value="state.image = $event ?? undefined"
        />
      </UFormField>

      <UFormField label="Nama Lengkap" name="name" required>
        <UInput
          v-model="state.name"
          autocomplete="name"
          enterkeyhint="next"
          placeholder="Masukkan nama lengkap anda"
          class="w-full"
        />
      </UFormField>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <UFormField class="min-w-0" label="Nomor HP" name="noHp" required>
          <UInput
            v-model="state.noHp"
            class="w-full"
            type="tel"
            inputmode="tel"
            autocomplete="tel"
            enterkeyhint="next"
            placeholder="08xxxxxxxxxx"
          />
        </UFormField>

        <UFormField class="min-w-0" label="Username" name="username" required>
          <UInput
            v-model="state.username"
            class="w-full"
            autocomplete="username"
            autocorrect="off"
            autocapitalize="none"
            spellcheck="false"
            enterkeyhint="next"
            placeholder="Masukkan username anda"
          />
        </UFormField>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <UFormField class="min-w-0" label="Password" name="password" required>
          <InputPassword
            v-model="state.password"
            autocomplete="new-password"
            enterkeyhint="next"
            placeholder="Masukkan password anda"
          />
        </UFormField>

        <UFormField class="min-w-0" label="Konfirmasi Password" name="confirmPassword" required>
          <InputPassword
            v-model="state.confirmPassword"
            autocomplete="new-password"
            enterkeyhint="next"
            placeholder="Masukkan konfirmasi password"
          />
        </UFormField>
      </div>

      <UFormField label="Pilih Kelompok" name="idKelompok" required>
        <SelectKelompok v-model="state.idKelompok" :disabled="isLoading" />
      </UFormField>

      <UButton class="flex w-full justify-center" type="submit" :loading="isLoading">
        Daftar
      </UButton>
      <p class="text-center text-sm text-muted">
        Sudah punya akun?
        <NuxtLink to="/" class="font-medium text-primary hover:underline">
          Masuk sekarang
        </NuxtLink>
      </p>
    </UForm>
  </AuthCardLayout>
</template>
