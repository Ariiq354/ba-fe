export function getApiUrl() {
  return useRuntimeConfig().public.apiUrl;
}

export function getImageUrl(path?: string | null) {
  if (!path) return undefined;
  return `${useRuntimeConfig().public.imageUrl}/${path.replace(/^\/+/, "")}`;
}

export function apiFetch<T = unknown>(
  request: Parameters<typeof $fetch>[0],
  options?: Parameters<typeof $fetch>[1],
) {
  return useNuxtApp().$api<T>(request, options);
}

interface PaginatedResult<T> {
  total: number | string;
  data: T[];
}

export async function fetchAllPages<T>(
  path: string,
  query: Record<string, unknown> = {},
  options: { limit?: number; signal?: AbortSignal } = {},
): Promise<T[]> {
  const { limit = 100, signal } = options;
  const results: T[] = [];
  let page = 1;
  let total = 0;

  do {
    signal?.throwIfAborted();
    const response = await apiFetch<PaginatedResult<T>>(path, {
      query: { ...query, page, limit },
      signal,
    });
    results.push(...response.data);
    total = Number(response.total) || 0;
    page++;
    if (!response.data.length) break;
  } while (results.length < total);

  return results;
}

export const useApi = createUseFetch((callerOptions) => ({
  $fetch: useNuxtApp().$api as typeof $fetch,
  ...callerOptions,
}));
