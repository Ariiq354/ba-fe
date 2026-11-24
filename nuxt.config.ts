const defaultApiUrl = "https://api.ubberkahamanah.my.id";
const defaultImageUrl = "https://assets.ubberkahamanah.my.id";

function normalizeUrl(value: string | undefined, fallback: string) {
  return (value?.trim() || fallback).replace(/\/+$/, "");
}

function getOrigin(url: string) {
  try {
    return new URL(url).origin;
  } catch {
    return url;
  }
}

const apiUrl = normalizeUrl(process.env.NUXT_PUBLIC_API_URL, defaultApiUrl);
const imageUrl = normalizeUrl(process.env.NUXT_PUBLIC_IMAGE_URL, defaultImageUrl);

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false },

  ssr: false,
  spaLoadingTemplate: true,

  runtimeConfig: {
    public: {
      apiUrl,
      imageUrl,
    },
  },

  nitro: {
    preset: "static",
  },

  modules: ["nuxt-security", "@nuxt/ui", "@nuxt/image", "@vueuse/nuxt"],

  css: ["~/assets/css/main.css"],

  image: {
    provider: "none",
  },

  ui: {
    colorMode: false,
  },

  imports: {
    scan: false,
  },

  components: {
    dirs: [],
  },

  security: {
    headers: {
      crossOriginResourcePolicy: "same-site",
      contentSecurityPolicy: {
        "img-src": ["'self'", "data:", "blob:", getOrigin(imageUrl)],
      },
    },
  },

  icon: {
    clientBundle: {
      scan: {
        globInclude: ["**/*.{vue,jsx,tsx,md,mdc,mdx,yml,yaml,ts,js}"],
      },
    },
  },
});
