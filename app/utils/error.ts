import { FetchError } from "ofetch";

export function extractErrorMessage(error: unknown, fallback = "Terjadi kesalahan."): string {
  if (error instanceof FetchError && error.data && typeof error.data === "object") {
    if (
      "detail" in error.data &&
      typeof error.data.detail === "string" &&
      error.data.detail.trim()
    ) {
      return error.data.detail;
    }
    if ("message" in error.data && error.data.message) {
      return String(error.data.message);
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
