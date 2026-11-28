<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { ProfileForm, UserProfile } from "../model";
import InputFile from "~/components/input/InputFile.vue";
import SelectKecamatan from "~/components/select/SelectKecamatan.vue";
import SelectKelurahan from "~/components/select/SelectKelurahan.vue";
import SelectKota from "~/components/select/SelectKota.vue";
import SelectProvinsi from "~/components/select/SelectProvinsi.vue";
import { apiFetch, useApi } from "~/composables/fetch";
import { useToastError, useToastSuccess } from "~/composables/toast";
import { clearAnggotaOptionsCache } from "~/composables/useActorAnggota";
import { authClient } from "~/utils/auth";
import { extractErrorMessage } from "~/utils/error";
import { uploadFile } from "~/utils/upload";
import { PENGGUNA_LIST_KEY, PENGGUNA_PROFILE_KEY, profileSchema } from "../model";

const emit = defineEmits<{ close: [] }>();

const formId = useId();
const state = reactive<Partial<ProfileForm>>({});
const isLoading = shallowRef(false);
const session = authClient.useSession();
let uploadedAvatar: { file: File; key: string } | undefined;
let hydrated = false;

const {
  data: userProfile,
  status,
  error,
  refresh,
} = useApi<UserProfile>("/api/v1/pengguna/profile", {
  key: PENGGUNA_PROFILE_KEY,
});

watch(
  userProfile,
  (userData) => {
    if (!userData || hydrated) return;
    hydrated = true;
    Object.assign(state, {
      name: userData.name ?? "",
      avatarUrl: userData.image ?? undefined,
      noHp: userData.noHp ?? "",
      nik: userData.nik ?? "",
      namaBank: userData.namaBank ?? "",
      noRekening: userData.noRekening ?? "",
      pemilikRekening: userData.pemilikRekening ?? "",
      jalan: userData.jalan ?? "",
      idProvinsi: userData.idProvinsi ?? undefined,
      idKabupatenKota: userData.idKabupatenKota ?? undefined,
      idKecamatan: userData.idKecamatan ?? undefined,
      idDesaKelurahan: userData.idDesaKelurahan ?? undefined,
    });
  },
  { immediate: true },
);

async function onSubmit(event: FormSubmitEvent<ProfileForm>) {
  if (isLoading.value || status.value !== "success") return;
  isLoading.value = true;
  try {
    let uploadedImageKey: string | undefined;
    let imageAction: "keep" | "remove" | "update" = "keep";

    if (event.data.avatar instanceof File) {
      uploadedImageKey =
        uploadedAvatar?.file === event.data.avatar
          ? uploadedAvatar.key
          : await uploadFile(event.data.avatar, "avatar");
      uploadedAvatar = { file: event.data.avatar, key: uploadedImageKey };
      imageAction = "update";
    } else if (!state.avatarUrl && userProfile.value?.image) {
      imageAction = "remove";
    }

    await apiFetch("/api/v1/pengguna/profile", {
      method: "PATCH",
      body: {
        name: event.data.name,
        image: uploadedImageKey,
        imageAction,
        noHp: event.data.noHp || undefined,
        nik: event.data.nik || undefined,
        namaBank: event.data.namaBank || undefined,
        noRekening: event.data.noRekening || undefined,
        pemilikRekening: event.data.pemilikRekening || undefined,
        jalan: event.data.jalan || undefined,
        idProvinsi: event.data.idProvinsi || undefined,
        idKabupatenKota: event.data.idKabupatenKota || undefined,
        idKecamatan: event.data.idKecamatan || undefined,
        idDesaKelurahan: event.data.idDesaKelurahan || undefined,
      },
    });

    await session.value.refetch();
    clearAnggotaOptionsCache();
    clearNuxtData(PENGGUNA_PROFILE_KEY);
    void refreshNuxtData(PENGGUNA_LIST_KEY);

    useToastSuccess("Berhasil", "Profil Anda berhasil diperbarui");
    emit("close");
  } catch (err: unknown) {
    useToastError("Gagal", extractErrorMessage(err, "Gagal memperbarui profil"));
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <UModal
    title="Ubah Profil"
    description="Perbarui informasi profil Anda."
    :ui="{ content: 'sm:max-w-2xl' }"
    :dismissible="!isLoading"
    :close="isLoading ? false : { onClick: () => emit('close') }"
  >
    <template #body>
      <div v-if="status === 'pending'" class="space-y-6">
        <USkeleton class="aspect-square w-40 rounded-lg" />
        <div class="space-y-4">
          <USkeleton class="h-4 w-32" />
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <USkeleton class="h-9 rounded-md sm:col-span-2" />
            <USkeleton class="h-9 rounded-md" />
            <USkeleton class="h-9 rounded-md" />
          </div>
        </div>
        <div class="space-y-4">
          <USkeleton class="h-4 w-40" />
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <USkeleton class="h-9 rounded-md" />
            <USkeleton class="h-9 rounded-md" />
            <USkeleton class="h-9 rounded-md sm:col-span-2" />
          </div>
        </div>
        <div class="space-y-4">
          <USkeleton class="h-4 w-36" />
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <USkeleton class="h-9 rounded-md sm:col-span-2" />
            <USkeleton class="h-9 rounded-md" />
            <USkeleton class="h-9 rounded-md" />
            <USkeleton class="h-9 rounded-md" />
            <USkeleton class="h-9 rounded-md" />
          </div>
        </div>
      </div>
      <UAlert
        v-else-if="error"
        role="alert"
        title="Gagal Memuat Profil"
        description="Data profil belum dapat dimuat. Silakan coba lagi."
        color="error"
        variant="subtle"
        icon="i-tabler-alert-circle"
        :actions="[
          { label: 'Coba lagi', color: 'error', variant: 'outline', onClick: () => refresh() },
        ]"
      />
      <UForm
        v-else
        :id="formId"
        :schema="profileSchema"
        :state="state"
        :disabled="isLoading"
        class="space-y-6"
        @submit="onSubmit"
      >
        <UFormField name="avatar">
          <InputFile
            v-model:file="state.avatar"
            v-model:foto="state.avatarUrl"
            accept="image/png,image/jpeg,image/jpg,image/webp"
            :disabled="isLoading"
            label="Foto Profil"
            description="(max. 5MB)"
          />
        </UFormField>

        <fieldset class="space-y-4">
          <legend class="text-sm font-semibold text-highlighted">Informasi Pribadi</legend>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField label="Nama Lengkap" name="name" required class="sm:col-span-2">
              <UInput
                v-model="state.name"
                autocomplete="name"
                placeholder="Masukkan nama lengkap"
                class="w-full"
              />
            </UFormField>

            <UFormField label="No. Handphone" name="noHp">
              <UInput
                v-model="state.noHp"
                type="tel"
                inputmode="tel"
                autocomplete="tel"
                placeholder="08xxxxxxxxxx"
                class="w-full"
              />
            </UFormField>

            <UFormField label="NIK" name="nik">
              <UInput
                v-model="state.nik"
                inputmode="numeric"
                placeholder="Masukkan NIK"
                class="w-full"
              />
            </UFormField>
          </div>
        </fieldset>

        <fieldset class="space-y-4">
          <legend class="text-sm font-semibold text-highlighted">Informasi Rekening Bank</legend>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField label="Nama Bank" name="namaBank">
              <UInput
                v-model="state.namaBank"
                placeholder="Contoh: BCA, Mandiri, BNI"
                class="w-full"
              />
            </UFormField>

            <UFormField label="No. Rekening" name="noRekening">
              <UInput
                v-model="state.noRekening"
                inputmode="numeric"
                placeholder="Masukkan nomor rekening"
                class="w-full"
              />
            </UFormField>

            <UFormField label="Pemilik Rekening" name="pemilikRekening" class="sm:col-span-2">
              <UInput
                v-model="state.pemilikRekening"
                autocomplete="name"
                placeholder="Nama pemilik rekening sesuai buku tabungan"
                class="w-full"
              />
            </UFormField>
          </div>
        </fieldset>

        <fieldset class="space-y-4">
          <legend class="text-sm font-semibold text-highlighted">Alamat & Wilayah</legend>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <UFormField label="Alamat / Jalan" name="jalan" class="sm:col-span-2">
              <UInput
                v-model="state.jalan"
                autocomplete="street-address"
                placeholder="Masukkan nama jalan, RT/RW, dsb."
                class="w-full"
              />
            </UFormField>

            <UFormField label="Provinsi" name="idProvinsi">
              <SelectProvinsi v-model="state.idProvinsi" :disabled="isLoading" class="w-full" />
            </UFormField>

            <UFormField label="Kota / Kabupaten" name="idKabupatenKota">
              <SelectKota
                v-model="state.idKabupatenKota"
                :id-provinsi="state.idProvinsi"
                :disabled="isLoading"
                class="w-full"
              />
            </UFormField>

            <UFormField label="Kecamatan" name="idKecamatan">
              <SelectKecamatan
                v-model="state.idKecamatan"
                :id-kota="state.idKabupatenKota"
                :disabled="isLoading"
                class="w-full"
              />
            </UFormField>

            <UFormField label="Desa / Kelurahan" name="idDesaKelurahan">
              <SelectKelurahan
                v-model="state.idDesaKelurahan"
                :id-kecamatan="state.idKecamatan"
                :disabled="isLoading"
                class="w-full"
              />
            </UFormField>
          </div>
        </fieldset>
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
        <UButton
          type="submit"
          :form="formId"
          icon="i-tabler-check"
          :loading="isLoading"
          :disabled="status !== 'success'"
        >
          Simpan
        </UButton>
      </div>
    </template>
  </UModal>
</template>
