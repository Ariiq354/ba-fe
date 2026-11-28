<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { PengajuanPemindahbukuan, TipePemindahbukuan } from "../model";
import type { AnggotaSimpanan, HargaSaham, SaldoSimpanan } from "~/features/simpanan/model";
import InputRupiah from "~/components/input/InputRupiah.vue";
import { apiFetch, useApi } from "~/composables/fetch";
import { runSafeRefresh, useToastError, useToastSuccess } from "~/composables/toast";
import { useAnggotaOptions, useCurrentActor } from "~/composables/useActorAnggota";
import { SAHAM_LATEST_KEY } from "~/features/saham/model";
import { getSaldoSimpananModalKey } from "~/features/simpanan/data";
import { getAnggotaOptions } from "~/features/simpanan/model";
import { can } from "~/utils/auth";
import { extractErrorMessage } from "~/utils/error";
import { formatRupiah } from "~/utils/format";
import {
  getPemindahbukuanLimit,
  getPemindahbukuanOptions,
  getPemindahbukuanSchema,
} from "../model";
import PemilihSumberPemindahbukuan from "./PemilihSumberPemindahbukuan.vue";
import PemilihTujuanPemindahbukuan from "./PemilihTujuanPemindahbukuan.vue";

const { refresh } = defineProps<{ refresh: (userIds: number[]) => Promise<void> }>();
const emit = defineEmits<{ close: [] }>();

const formId = useId();
const { actorId, actorName, actorRole } = useCurrentActor();
const canDelegate = computed(() => can(actorRole.value, "inputSimpanan", "manage"));
const canBuyback = computed(() => can(actorRole.value, "approvalPemindahbukuan", "manage"));
const tipeOptions = computed(() => getPemindahbukuanOptions(canBuyback.value));

const isLoading = shallowRef(false);
const selectedDestination = shallowRef<AnggotaSimpanan>();
const state = reactive({
  tipePemindahbukuan: "tabungan_ke_tabungan" as TipePemindahbukuan,
  idUserSumber: actorId.value as number | undefined,
  nominal: undefined as number | undefined,
  jumlahSaham: undefined as number | undefined,
  keterangan: "",
});

const conversion = computed(() => state.tipePemindahbukuan === "tabungan_ke_saham");
const shareTransfer = computed(() => state.tipePemindahbukuan === "saham_ke_saham");
const buyback = computed(() => state.tipePemindahbukuan === "pembelian_kembali_saham");
const needsPrice = computed(() => conversion.value || buyback.value);

watch(canBuyback, (allowed) => {
  if (!allowed && buyback.value) state.tipePemindahbukuan = "tabungan_ke_tabungan";
});

const {
  data: sources,
  status: sourceStatus,
  error: sourceError,
  refresh: refreshSources,
} = useAnggotaOptions();

const sourceOptions = computed(() => {
  const options = getAnggotaOptions(sources.value?.data ?? []).map((option) =>
    option.value === actorId.value ? { ...option, label: `${option.label} (Saya)` } : option,
  );
  if (actorId.value === undefined || options.some((option) => option.value === actorId.value)) {
    return options;
  }
  return [
    {
      label: `${actorName.value} (Saya)`,
      value: actorId.value,
      disabled: true,
    },
    ...options,
  ];
});

const hasAvailableSource = computed(() => sourceOptions.value.some((option) => !option.disabled));
const sourceMember = computed(() =>
  sources.value?.data.find((member) => member.id === state.idUserSumber),
);

watch(
  [actorId, canDelegate],
  ([id, delegatable]) => {
    if (id === undefined) return;
    if (!delegatable || state.idUserSumber === undefined) {
      state.idUserSumber = id;
    }
  },
  { immediate: true },
);

const destinationMember = computed(() =>
  conversion.value ? sourceMember.value : selectedDestination.value,
);
const formState = computed(() => ({
  ...state,
  idUserTujuan: destinationMember.value?.id,
}));

function onTipeChange() {
  state.nominal = undefined;
  state.jumlahSaham = undefined;
  selectedDestination.value = undefined;
}

watch(
  () => state.idUserSumber,
  (id) => {
    if (selectedDestination.value?.id === id) selectedDestination.value = undefined;
  },
);

const balanceEnabled = computed(
  () => state.idUserSumber !== undefined && !!sourceMember.value?.noAnggota?.trim(),
);
const balanceKey = computed(() =>
  state.idUserSumber !== undefined
    ? getSaldoSimpananModalKey(state.idUserSumber)
    : "simpanan-saldo-modal-empty",
);
const balanceQuery = computed(() =>
  state.idUserSumber !== undefined ? { userId: state.idUserSumber } : {},
);

const {
  data: balance,
  status: balanceStatus,
  error: balanceError,
  refresh: refreshBalance,
} = useApi<SaldoSimpanan>("/api/v1/simpanan/saldo", {
  key: balanceKey,
  query: balanceQuery,
  enabled: balanceEnabled,
  watch: [balanceEnabled],
  getCachedData: () => undefined,
});

const activeBalance = computed(() =>
  balanceEnabled.value && balanceStatus.value === "success" ? balance.value : undefined,
);

const {
  data: price,
  status: priceStatus,
  error: priceError,
  refresh: refreshPrice,
} = useApi<HargaSaham>("/api/v1/master-saham/latest", {
  key: SAHAM_LATEST_KEY,
  enabled: needsPrice,
  watch: [needsPrice],
  getCachedData: () => undefined,
});

const schema = computed(() => getPemindahbukuanSchema(activeBalance.value, price.value));
const maxAmount = computed(() =>
  getPemindahbukuanLimit(state.tipePemindahbukuan, activeBalance.value, price.value),
);
const ready = computed(
  () =>
    (!buyback.value || canBuyback.value) &&
    sourceStatus.value === "success" &&
    balanceEnabled.value &&
    (buyback.value || !!destinationMember.value?.noAnggota?.trim()) &&
    balanceStatus.value === "success" &&
    maxAmount.value > 0 &&
    (!needsPrice.value || priceStatus.value === "success"),
);

async function onSubmit(event: FormSubmitEvent<PengajuanPemindahbukuan>) {
  if (isLoading.value || !ready.value) return;
  isLoading.value = true;
  try {
    await apiFetch("/api/v1/pemindahbukuan", {
      method: "POST",
      body: event.data,
    });
  } catch (error) {
    useToastError(
      "Gagal Mengajukan Pemindahbukuan",
      extractErrorMessage(error, "Pengajuan gagal disimpan. Silakan coba lagi."),
    );
    isLoading.value = false;
    return;
  }
  useToastSuccess("Pemindahbukuan Berhasil Diajukan", "Pengajuan menunggu persetujuan admin.");
  emit("close");
  const affectedUserIds =
    event.data.tipePemindahbukuan === "pembelian_kembali_saham"
      ? [event.data.idUserSumber]
      : [event.data.idUserSumber, event.data.idUserTujuan];
  runSafeRefresh(() => refresh(affectedUserIds));
}
</script>

<template>
  <UModal
    title="Ajukan Pemindahbukuan"
    description="Pindahkan simpanan berdasarkan saldo atau saham yang tersedia."
    :ui="{ content: 'sm:max-w-4xl' }"
    :dismissible="!isLoading"
    :close="isLoading ? false : { onClick: () => emit('close') }"
  >
    <template #body>
      <UForm
        :id="formId"
        :schema="schema"
        :state="formState"
        :disabled="isLoading"
        class="space-y-5"
        @submit="onSubmit"
      >
        <UFormField label="Jenis Pemindahbukuan" name="tipePemindahbukuan" required>
          <USelect
            v-model="state.tipePemindahbukuan"
            :items="tipeOptions"
            class="w-full"
            @update:model-value="onTipeChange"
          />
        </UFormField>
        <div class="grid gap-4 sm:grid-cols-2">
          <PemilihSumberPemindahbukuan
            v-model:source-id="state.idUserSumber"
            :can-delegate="canDelegate"
            :actor-name="actorName"
            :source-options="sourceOptions"
            :has-available-source="hasAvailableSource"
            :source-status="sourceStatus"
            :source-error="sourceError"
            :source-member="sourceMember"
            :balance-enabled="balanceEnabled"
            :balance="activeBalance"
            :balance-status="balanceStatus"
            :balance-error="balanceError"
            :share-mode="shareTransfer || buyback"
            :disabled="isLoading"
            @refresh-sources="refreshSources()"
            @refresh-balance="refreshBalance()"
          />
          <UFormField v-if="buyback" label="Pembayaran melalui">
            <UInput model-value="Bank BSI" readonly class="w-full" />
          </UFormField>
          <PemilihTujuanPemindahbukuan
            v-else
            v-model="selectedDestination"
            :source="sourceMember"
            :tipe="state.tipePemindahbukuan"
            :disabled="isLoading"
          />
        </div>
        <UFormField
          v-if="state.tipePemindahbukuan === 'tabungan_ke_tabungan'"
          label="Nominal"
          name="nominal"
          required
        >
          <InputRupiah v-model="state.nominal" :max="Math.max(1, maxAmount)" />
        </UFormField>
        <UFormField v-else label="Jumlah Saham (Lembar)" name="jumlahSaham" required>
          <UInputNumber
            v-model="state.jumlahSaham"
            :min="buyback ? 0.5 : 1"
            :max="Math.max(buyback ? 0.5 : 1, maxAmount)"
            :step="buyback ? 0.5 : 1"
            :format-options="{ maximumFractionDigits: buyback ? 1 : 0 }"
            locale="id-ID"
            disable-wheel-change
            class="w-full"
          />
        </UFormField>
        <UAlert
          v-if="needsPrice && priceError"
          role="alert"
          title="Harga Saham Belum Tersedia"
          color="error"
          variant="subtle"
          :actions="[{ label: 'Coba lagi', color: 'error', onClick: () => refreshPrice() }]"
        />
        <p v-else-if="needsPrice" class="text-sm text-muted tabular-nums">
          Harga jual per lembar:
          {{
            priceStatus === "pending" ? "Memuat..." : price ? formatRupiah(price.hargaJual) : "—"
          }}. Harga final ditetapkan saat pengajuan dan digunakan saat approval.
        </p>
        <p
          v-if="buyback && priceStatus === 'success' && price && state.jumlahSaham"
          aria-live="polite"
          class="font-semibold tabular-nums"
        >
          Estimasi pembayaran: {{ formatRupiah(state.jumlahSaham * price.hargaJual) }}
        </p>
        <UAlert
          v-if="
            balanceEnabled &&
            balanceStatus === 'success' &&
            maxAmount === 0 &&
            (!needsPrice || priceStatus === 'success')
          "
          title="Saldo atau Saham Tidak Mencukupi"
          description="Tidak ada saldo atau saham tersedia untuk pengajuan ini."
          color="info"
          variant="subtle"
        />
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
