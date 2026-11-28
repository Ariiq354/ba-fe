import { MONITORING_SIMPANAN_KEY } from "~/features/monitoring/model";
import { getSaldoSimpananKey } from "~/features/simpanan/data";

export const PEMINDAHBUKUAN_LIST_KEY = "pemindahbukuan-list";
export const PEMINDAHBUKUAN_MUTASI_LIST_KEY = "pemindahbukuan-mutasi-list";
export const PEMINDAHBUKUAN_PENDING_KEY = "pemindahbukuan-pending";

export async function refreshPemindahbukuanData(
  userIds: number[],
  refreshList: () => Promise<void>,
  excludeKey?: string,
) {
  const keys = [
    PEMINDAHBUKUAN_LIST_KEY,
    PEMINDAHBUKUAN_MUTASI_LIST_KEY,
    PEMINDAHBUKUAN_PENDING_KEY,
    MONITORING_SIMPANAN_KEY,
    ...[...new Set(userIds)].map(getSaldoSimpananKey),
  ].filter((key) => key !== excludeKey);
  await Promise.all([refreshList(), refreshNuxtData(keys)]);
}
