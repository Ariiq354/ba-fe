<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import type { RejectReasonSchema } from "~/utils/validation";
import { rejectReasonSchema } from "~/utils/validation";

const {
  title,
  description,
  confirmLabel,
  confirmColor,
  formId,
  isReject,
  loading,
  canProcess,
  stale,
  rejectPlaceholder,
} = defineProps<{
  title: string;
  description?: string;
  confirmLabel: string;
  confirmColor: "primary" | "error" | "warning";
  formId?: string;
  isReject?: boolean;
  loading: boolean;
  canProcess: boolean;
  stale?: boolean;
  rejectPlaceholder?: string;
}>();

const emit = defineEmits<{
  close: [];
  confirm: [alasanPenolakan?: string];
}>();

const fallbackFormId = useId();
const resolvedFormId = computed(() => formId ?? fallbackFormId);
const state = reactive({ alasanPenolakan: "" });

function onReject(event: FormSubmitEvent<RejectReasonSchema>) {
  emit("confirm", event.data.alasanPenolakan);
}
</script>

<template>
  <UModal
    :title="title"
    :description="description"
    :dismissible="!loading"
    :close="loading ? false : { onClick: () => emit('close') }"
  >
    <template #body>
      <div class="space-y-4">
        <slot />
        <p v-if="stale" role="alert" class="text-sm text-error">
          Data telah berubah. Tutup dan periksa daftar terbaru.
        </p>
        <UForm
          v-if="isReject"
          :id="resolvedFormId"
          :schema="rejectReasonSchema"
          :state="state"
          :disabled="loading"
          @submit="onReject"
        >
          <UFormField label="Alasan Penolakan" name="alasanPenolakan" required>
            <UTextarea
              v-model="state.alasanPenolakan"
              :placeholder="rejectPlaceholder"
              class="w-full"
            />
          </UFormField>
        </UForm>
      </div>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton color="neutral" variant="ghost" :disabled="loading" @click="emit('close')">
          Kembali
        </UButton>
        <UButton
          :type="isReject ? 'submit' : 'button'"
          :form="isReject ? resolvedFormId : undefined"
          :color="confirmColor"
          :loading="loading"
          :disabled="!canProcess"
          @click="!isReject && emit('confirm')"
        >
          {{ confirmLabel }}
        </UButton>
      </div>
    </template>
  </UModal>
</template>
