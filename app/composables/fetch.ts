export function getApiUrl() {
  return useRuntimeConfig().public.apiUrl;
}

export function getImageUrl(path?: string | null) {
  if (!path) return undefined;
  return `${useRuntimeConfig().public.imageUrl}/${path.replace(/^\/+/, "")}`;
}

export const useApi = createUseFetch({
  baseURL: () => getApiUrl(),
  credentials: "include",
});
