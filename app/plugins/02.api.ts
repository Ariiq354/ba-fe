import type { FetchContext } from "ofetch";
import { useToastError } from "~/composables/toast";
import { authClient, clearSessionCache } from "~/utils/auth";

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig();
  let unauthorizedRedirecting = false;

  async function handleUnauthorized() {
    if (unauthorizedRedirecting) return;

    await nuxtApp.runWithContext(async () => {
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
    });
  }

  function onUnauthorizedResponse(context: FetchContext & { response: Response }) {
    if (context.response.status === 401) {
      void handleUnauthorized();
    }
  }

  const baseApi = $fetch.create({
    baseURL: config.public.apiUrl,
    credentials: "include",
    onResponseError: onUnauthorizedResponse,
  });

  const api = ((request: Parameters<typeof $fetch>[0], options?: Parameters<typeof $fetch>[1]) => {
    const callerHooks = options?.onResponseError;
    const onResponseError = callerHooks
      ? [onUnauthorizedResponse, ...(Array.isArray(callerHooks) ? callerHooks : [callerHooks])]
      : onUnauthorizedResponse;
    return baseApi(request, { ...options, onResponseError });
  }) as typeof $fetch;

  return {
    provide: {
      api,
    },
  };
});
