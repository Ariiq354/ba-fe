import type { NitroFetchOptions, NitroFetchRequest } from "nitropack";
import { useToastError } from "~/composables/toast";
import { authClient, clearSessionCache } from "~/utils/auth";

export function getApiUrl() {
  return useRuntimeConfig().public.apiUrl;
}

export function getImageUrl(path?: string | null) {
  if (!path) return undefined;
  return `${useRuntimeConfig().public.imageUrl}/${path.replace(/^\/+/, "")}`;
}

let unauthorizedRedirecting = false;

async function handleUnauthorized() {
  if (unauthorizedRedirecting) return;
  const route = useRoute();
  if (!route.path.startsWith("/dashboard")) return;

  unauthorizedRedirecting = true;
  try {
    clearSessionCache();
    authClient.$store.notify("$sessionSignal");
    clearNuxtData();
    useToastError("Sesi Berakhir", "Silakan masuk kembali.");
    await navigateTo("/", { replace: true });
  } finally {
    unauthorizedRedirecting = false;
  }
}

export function apiFetch<T = unknown>(
  request: NitroFetchRequest,
  options?: NitroFetchOptions<NitroFetchRequest>,
) {
  return $fetch<T>(request, {
    baseURL: getApiUrl(),
    credentials: "include",
    ...options,
    async onResponseError(context) {
      if (context.response.status === 401) {
        void handleUnauthorized();
      }
      const callerHook = options?.onResponseError;
      if (Array.isArray(callerHook)) {
        for (const fn of callerHook) await fn(context);
      } else {
        await callerHook?.(context);
      }
    },
  });
}

interface PaginatedResult<T> {
  total: number | string;
  data: T[];
}

export async function fetchAllPages<T>(
  path: string,
  query: Record<string, unknown> = {},
  limit = 100,
): Promise<T[]> {
  const results: T[] = [];
  let page = 1;
  let total = 0;

  do {
    const response = await apiFetch<PaginatedResult<T>>(path, {
      query: { ...query, page, limit },
    });
    results.push(...response.data);
    total = Number(response.total) || 0;
    page++;
    if (!response.data.length) break;
  } while (results.length < total);

  return results;
}

export const useApi = createUseFetch({
  baseURL: () => getApiUrl(),
  credentials: "include",
  onResponseError({ response }) {
    if (response.status === 401) {
      void handleUnauthorized();
    }
  },
});
