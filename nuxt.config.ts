export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false },

  ssr: false,
  spaLoadingTemplate: true,

  app: {
    head: {
      htmlAttrs: { lang: "id" },
      title: "Berkah Amanah",
    },
  },

  runtimeConfig: {
    public: {
      apiUrl: "https://api.ubberkahamanah.my.id",
      imageUrl: "https://assets.ubberkahamanah.my.id",
    },
  },

  nitro: {
    preset: "static",
    output: {
      publicDir: "dist",
    },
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
        "script-src": false,
        "img-src": ["'self'", "data:", "blob:", "https://assets.ubberkahamanah.my.id"],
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
