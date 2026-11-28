import { MONITORING_PEMBIAYAAN_KEY } from "~/features/monitoring/model";

export const PEMBIAYAAN_LIST_KEY = "pembiayaan-list";
export const PEMBIAYAAN_APPROVAL_LIST_KEY = "pembiayaan-approval-list";
export const PEMBIAYAAN_PENDING_KEY = "pembiayaan-pending";

export function getPembiayaanOptionsKey(userId: number) {
  return `pembiayaan-options-${userId}`;
}

export async function refreshPembiayaanData(
  refreshList: () => Promise<void>,
  excludeKey?: string,
  userId?: number,
) {
  const keys = [
    PEMBIAYAAN_LIST_KEY,
    PEMBIAYAAN_APPROVAL_LIST_KEY,
    PEMBIAYAAN_PENDING_KEY,
    MONITORING_PEMBIAYAAN_KEY,
    ...(userId !== undefined ? [getPembiayaanOptionsKey(userId)] : []),
  ].filter((key) => key !== excludeKey);
  await Promise.all([refreshList(), refreshNuxtData(keys)]);
}
