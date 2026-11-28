import type { MaybeRefOrGetter } from "vue";
import type { SimulasiMarginResponse } from "./model";
import { useDebounceFn } from "#imports";
import { apiFetch } from "~/composables/fetch";
import { extractErrorMessage } from "~/utils/error";
import { pembiayaanSchema } from "./model";

export interface SimulasiMarginInput {
  jumlahPokok: number | undefined;
  jangkaWaktuBulan: number | undefined;
  persenMarginTahun: number | undefined;
  customMarginActive: boolean;
}

const simulasiSchema = pembiayaanSchema
  .pick({ jumlahPokok: true, jangkaWaktuBulan: true, persenMarginTahun: true })
  .partial({ jangkaWaktuBulan: true });

export function useSimulasiMargin(input: MaybeRefOrGetter<SimulasiMarginInput>) {
  const result = shallowRef<SimulasiMarginResponse>();
  const loading = shallowRef(false);
  const error = shallowRef("");

  let controller: AbortController | undefined;

  async function runRequest(body: ReturnType<typeof simulasiSchema.parse>, signal: AbortSignal) {
    try {
      const response = await apiFetch<SimulasiMarginResponse>(
        "/api/v1/pembiayaan/simulasi-margin",
        {
          method: "POST",
          body,
          signal,
          retry: 0,
        },
      );
      if (!signal.aborted) result.value = response;
    } catch (err) {
      if (!signal.aborted) {
        error.value = extractErrorMessage(
          err,
          "Simulasi margin belum dapat dimuat. Silakan coba lagi.",
        );
      }
    } finally {
      if (!signal.aborted) loading.value = false;
    }
  }

  const debouncedFetch = useDebounceFn(runRequest, 1000);

  function cancelPending() {
    debouncedFetch.cancel();
    controller?.abort();
    controller = undefined;
  }

  function trigger(immediate = false) {
    cancelPending();
    result.value = undefined;
    error.value = "";
    loading.value = false;

    const current = toValue(input);
    if (current.customMarginActive && current.persenMarginTahun === undefined) {
      return;
    }

    const parsed = simulasiSchema.safeParse({
      jumlahPokok: current.jumlahPokok,
      jangkaWaktuBulan: current.jangkaWaktuBulan,
      persenMarginTahun: current.customMarginActive ? current.persenMarginTahun : undefined,
    });
    if (!parsed.success) return;

    controller = new AbortController();
    loading.value = true;
    if (immediate) {
      void runRequest(parsed.data, controller.signal);
    } else {
      void debouncedFetch(parsed.data, controller.signal);
    }
  }

  watch(
    () => {
      const current = toValue(input);
      return [
        current.jumlahPokok,
        current.jangkaWaktuBulan,
        current.persenMarginTahun,
        current.customMarginActive,
      ] as const;
    },
    () => trigger(false),
  );

  onScopeDispose(cancelPending);

  return {
    result,
    loading,
    error,
    retry: () => trigger(true),
  };
}
