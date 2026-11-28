import { useToast } from "#ui/composables/useToast";
import { extractErrorMessage } from "~/utils/error";

export function useToastSuccess(title: string, description: string) {
  const toast = useToast();
  toast.add({
    title,
    description,
    icon: "i-tabler-circle-check",
    color: "success",
    duration: 3000,
  });
}

export function useToastError(title: string, description: string) {
  const toast = useToast();
  toast.add({
    title,
    description,
    icon: "i-tabler-circle-x",
    color: "error",
    duration: 3000,
  });
}

export async function runSafeRefresh(refresh: () => Promise<unknown>) {
  try {
    await refresh();
  } catch (error) {
    useToastError(
      "Gagal Memuat Ulang Data",
      extractErrorMessage(
        error,
        "Perubahan sudah tersimpan, tetapi data terbaru belum dapat dimuat.",
      ),
    );
  }
}
