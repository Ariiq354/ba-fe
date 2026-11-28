<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { PengajuanAngsuran } from "../model";
import type { PembiayaanOptionsResponse } from "~/features/pembiayaan/model";
import InputRupiah from "~/components/input/InputRupiah.vue";
import { apiFetch, useApi } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { useAnggotaOptions, useCurrentActor } from "~/composables/useActorAnggota";
import { getPembiayaanOptionsKey } from "~/features/pembiayaan/data";
import { getAnggotaOptions, paymentMethodOptions } from "~/features/simpanan/model";
import { can } from "~/utils/auth";
import { extractErrorMessage } from "~/utils/error";
import { MAX_INT32 } from "~/utils/validation";
import { getAngsuranSchema } from "../model";
import PemilihPembiayaan from "./PemilihPembiayaan.vue";
import RingkasanAngsuran from "./RingkasanAngsuran.vue";

const { refresh } = defineProps<{
  refresh: (userId: number) => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();

const formId = useId();
const { actorId, actorRole } = useCurrentActor();
const canDelegate = computed(() => can(actorRole.value, "angsuran", "delegate"));
const isLoading = shallowRef(false);

const state = reactive({
  userId: actorId.value as number | undefined,
  pembiayaanId: undefined as number | undefined,
  jumlahPembayaran: undefined as number | undefined,
  metodePembayaran: "Transfer" as PengajuanAngsuran["metodePembayaran"],
  keterangan: "",
});

watch(
  [actorId, canDelegate],
  ([id, delegatable]) => {
    if (id === undefined) return;
    if (!delegatable) {
      if (state.userId !== id) {
        state.userId = id;
        state.pembiayaanId = undefined;
        state.jumlahPembayaran = undefined;
      }
    } else if (state.userId === undefined) {
      state.userId = id;
    }
  },
  { immediate: true },
);

function onMemberChange() {
  state.pembiayaanId = undefined;
  state.jumlahPembayaran = undefined;
}

function onPembiayaanChange() {
  state.jumlahPembayaran = undefined;
}

const {
  data: members,
  status: membersStatus,
  error: membersError,
  refresh: refreshMembers,
} = useAnggotaOptions();

const memberOptions = computed(() => getAnggotaOptions(members.value?.data ?? []));
const memberReady = computed(
  () =>
    membersStatus.value === "success" &&
    state.userId !== undefined &&
    memberOptions.value.some((member) => member.value === state.userId && !member.disabled) &&
    (canDelegate.value || state.userId === actorId.value),
);

const pembiayaanKey = computed(() =>
  state.userId !== undefined ? getPembiayaanOptionsKey(state.userId) : "pembiayaan-options-empty",
);
const pembiayaanQuery = computed(() =>
  state.userId !== undefined ? { userId: state.userId } : {},
);

const {
  data: pembiayaan,
  status: pembiayaanStatus,
  error: pembiayaanError,
  refresh: refreshPembiayaan,
} = useApi<PembiayaanOptionsResponse>("/api/v1/pembiayaan/options", {
  key: pembiayaanKey,
  query: pembiayaanQuery,
  enabled: memberReady,
  watch: [memberReady],
});

const pembiayaanOptions = computed(() => (memberReady.value ? (pembiayaan.value?.data ?? []) : []));
const selectedPembiayaan = computed(() =>
  pembiayaanOptions.value.find((item) => item.id === state.pembiayaanId),
);

watch([pembiayaanOptions, pembiayaanStatus], () => {
  if (
    pembiayaanStatus.value === "success" &&
    state.pembiayaanId !== undefined &&
    !selectedPembiayaan.value
  ) {
    state.pembiayaanId = undefined;
    state.jumlahPembayaran = undefined;
  }
});

const maxAmount = computed(() => Math.min(selectedPembiayaan.value?.sisaTagihan ?? 0, MAX_INT32));
const schema = computed(() => getAngsuranSchema(selectedPembiayaan.value?.sisaTagihan ?? 0));
const ready = computed(
  () =>
    memberReady.value &&
    pembiayaanStatus.value === "success" &&
    !!selectedPembiayaan.value &&
    maxAmount.value > 0,
);

async function onSubmit(event: FormSubmitEvent<PengajuanAngsuran>) {
  const userId = state.userId;
  if (
    isLoading.value ||
    !ready.value ||
    userId === undefined ||
    event.data.pembiayaanId !== selectedPembiayaan.value?.id ||
    event.data.jumlahPembayaran > maxAmount.value
  )
    return;
  isLoading.value = true;
  try {
    await apiFetch("/api/v1/angsuran", {
      method: "POST",
      retry: 0,
      body: event.data,
    });
  } catch (error) {
    useToastError(
      "Gagal Mengajukan Angsuran",
      extractErrorMessage(error, "Pengajuan gagal disimpan. Silakan coba lagi."),
    );
    await Promise.allSettled([refresh(userId)]);
    isLoading.value = false;
    return;
  }
  useToastSuccess("Angsuran Berhasil Diajukan", "Menunggu persetujuan admin.");
  emit("close");
  runSafeRefresh(() => refresh(userId));
}
</script>

<template>
  <UModal
    title="Ajukan Angsuran"
    :ui="{ content: 'sm:max-w-2xl' }"
    :dismissible="!isLoading"
    :close="isLoading ? false : { onClick: () => emit('close') }"
  >
    <template #body>
      <UForm
        :id="formId"
        :schema="schema"
        :state="state"
        :disabled="isLoading"
        class="space-y-5"
        @submit="onSubmit"
      >
        <UFormField v-if="canDelegate" label="Anggota" name="userId" required>
          <USelectMenu
            v-model="state.userId"
            :items="memberOptions"
            value-key="value"
            placeholder="Pilih anggota"
            :loading="membersStatus === 'pending'"
            :disabled="membersStatus !== 'success' || isLoading"
            class="w-full"
            @update:model-value="onMemberChange"
          />
        </UFormField>
        <UAlert
          v-if="membersError"
          role="alert"
          title="Gagal Memuat Anggota"
          color="error"
          variant="subtle"
          :actions="[{ label: 'Coba lagi', color: 'error', onClick: () => refreshMembers() }]"
        />
        <p v-else-if="membersStatus === 'success' && !memberReady" class="text-sm text-muted">
          Pilih anggota dengan nomor anggota yang valid.
        </p>
        <UFormField label="Pembiayaan" name="pembiayaanId" required>
          <PemilihPembiayaan
            v-model="state.pembiayaanId"
            :options="pembiayaanOptions"
            :loading="pembiayaanStatus === 'pending'"
            :disabled="!memberReady || pembiayaanStatus !== 'success' || isLoading"
            @update:model-value="onPembiayaanChange"
          />
        </UFormField>
        <UAlert
          v-if="pembiayaanError && memberReady"
          role="alert"
          title="Gagal Memuat Pembiayaan"
          color="error"
          variant="subtle"
          :actions="[{ label: 'Coba lagi', color: 'error', onClick: () => refreshPembiayaan() }]"
        />
        <USkeleton
          v-else-if="pembiayaanStatus === 'pending' && state.pembiayaanId !== undefined"
          class="h-44 w-full"
        />
        <RingkasanAngsuran v-else-if="selectedPembiayaan" :ringkasan="selectedPembiayaan" />
        <UFormField label="Nominal Pembayaran" name="jumlahPembayaran" required>
          <InputRupiah
            v-model="state.jumlahPembayaran"
            :max="maxAmount"
            :disabled="!ready || isLoading"
          />
        </UFormField>
        <UFormField label="Metode Pembayaran" name="metodePembayaran" required>
          <USelect v-model="state.metodePembayaran" :items="paymentMethodOptions" class="w-full" />
        </UFormField>
        <UFormField label="Keterangan" name="keterangan">
          <UTextarea
            v-model="state.keterangan"
            placeholder="Tambahkan keterangan (opsional)"
            class="w-full"
          />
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
          icon="i-tabler-send"
          :loading="isLoading"
          :disabled="!ready"
        >
          Ajukan
        </UButton>
      </div>
    </template>
  </UModal>
</template>
