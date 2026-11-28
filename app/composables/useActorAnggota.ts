import type { MaybeRefOrGetter } from "vue";
import type { AnggotaOptionsResponse } from "~/features/simpanan/model";
import { authClient, parseUserId } from "~/utils/auth";
import { useApi } from "./fetch";

export const PENGGUNA_OPTIONS_KEY = "pengguna-options";
export const PENGGUNA_OPTIONS_ALL_KEY = "pengguna-options-all";

export function clearAnggotaOptionsCache() {
  clearNuxtData([PENGGUNA_OPTIONS_KEY, PENGGUNA_OPTIONS_ALL_KEY]);
}

export function useCurrentActor() {
  const session = authClient.useSession();
  const actorId = computed(() => parseUserId(session.value.data?.user.id));
  const actorName = computed(() => session.value.data?.user.name ?? "Saya");
  const actorRole = computed(() => session.value.data?.user.role);

  return {
    session,
    actorId,
    actorName,
    actorRole,
  };
}

interface UseAnggotaOptionsConfig {
  enabled?: MaybeRefOrGetter<boolean>;
  all?: boolean;
}

export function useAnggotaOptions(options: UseAnggotaOptionsConfig = {}) {
  const { enabled, all = false } = options;
  const isEnabled = enabled === undefined ? undefined : computed(() => toValue(enabled));

  return useApi<AnggotaOptionsResponse>("/api/v1/pengguna/options", {
    key: all ? PENGGUNA_OPTIONS_ALL_KEY : PENGGUNA_OPTIONS_KEY,
    ...(all ? { query: { all: true } } : {}),
    ...(isEnabled ? { enabled: isEnabled, watch: [isEnabled] } : { watch: false }),
    getCachedData: (key, nuxtApp, ctx) => {
      if (ctx.cause === "refresh:manual" || ctx.cause === "refresh:hook") return undefined;
      return nuxtApp.payload.data[key] ?? nuxtApp.static.data[key];
    },
  });
}
