<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { LoginSchema } from "./model";
import InputPassword from "~/components/input/InputPassword.vue";
import { useToastError } from "~/composables/toast";
import { authClient, clearSessionCache } from "~/utils/auth";
import AuthCardLayout from "./components/AuthCardLayout.vue";
import { initLoginFormdata, loginSchema } from "./model";

const state = reactive({ ...initLoginFormdata });
const isLoading = shallowRef(false);

async function onSubmit(event: FormSubmitEvent<LoginSchema>) {
  if (isLoading.value) return;
  isLoading.value = true;
  try {
    const { error } = await authClient.signIn.username({
      username: event.data.username,
      password: event.data.password,
      rememberMe: event.data.rememberMe,
    });

    if (error) {
      switch (error.code) {
        case "BANNED_USER":
          useToastError(
            "Akun belum aktif",
            "Akun Anda belum aktif. Silakan hubungi administrator.",
          );
          break;
        case "INVALID_USERNAME_OR_PASSWORD":
          useToastError("Login Gagal", "Username atau password yang Anda masukkan salah.");
          break;
        default:
          useToastError("Login Gagal", "Terjadi kesalahan. Silakan coba lagi beberapa saat lagi.");
      }
      return;
    }

    clearSessionCache();
    await navigateTo("/dashboard", { replace: true });
  } catch {
    useToastError("Login Gagal", "Terjadi kesalahan. Silakan coba lagi beberapa saat lagi.");
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <AuthCardLayout
    title="Selamat Datang"
    description="Masuk menggunakan akun Anda untuk melanjutkan."
  >
    <UForm
      :schema="loginSchema"
      :state="state"
      :disabled="isLoading"
      class="w-full space-y-4"
      @submit="onSubmit"
    >
      <UFormField label="Username" name="username" required>
        <UInput
          v-model="state.username"
          autocomplete="username"
          autocorrect="off"
          autocapitalize="none"
          spellcheck="false"
          enterkeyhint="next"
          placeholder="Masukkan username anda"
          class="w-full"
        />
      </UFormField>

      <UFormField label="Password" name="password" required>
        <InputPassword
          v-model="state.password"
          autocomplete="current-password"
          enterkeyhint="done"
          placeholder="Masukkan password anda"
        />
      </UFormField>

      <UCheckbox v-model="state.rememberMe" label="Ingat saya" />

      <UButton class="flex w-full justify-center" type="submit" :loading="isLoading">
        Masuk
      </UButton>
      <p class="text-center text-sm text-muted">
        Belum punya akun?
        <NuxtLink to="/register" class="font-medium text-primary hover:underline">
          Daftar sekarang
        </NuxtLink>
      </p>
    </UForm>
  </AuthCardLayout>
</template>
