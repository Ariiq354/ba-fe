import type { Akun } from "./model";
import { fetchAllPages } from "~/composables/fetch";

export const AKUN_LIST_KEY = "master-akun-list";
export const AKUN_OPTIONS_KEY = "master-akun-options";

export type AkunOptionItem = Pick<Akun, "id" | "kodeAkun" | "namaAkun" | "isActive">;

export function clearAkunOptionsCache() {
  clearNuxtData(AKUN_OPTIONS_KEY);
}

export function useAkunOptions() {
  return useAsyncData(AKUN_OPTIONS_KEY, (_nuxtApp, { signal }) =>
    fetchAllPages<AkunOptionItem>(
      "/api/v1/master-akun",
      { search: "", kategori: "all" },
      { signal },
    ),
  );
}
