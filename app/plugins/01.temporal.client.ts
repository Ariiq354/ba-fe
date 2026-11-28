export default defineNuxtPlugin(async () => {
  if (typeof globalThis.Temporal === "undefined") {
    const { install } = await import("temporal-polyfill/shim");
    install();
  }
});
