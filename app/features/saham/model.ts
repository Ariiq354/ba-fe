import type { TableColumn } from "@nuxt/ui";
import { z } from "zod";
import { formatTimestamp } from "~/utils/date";
import { formatRupiah } from "~/utils/format";
import { MAX_INT32 } from "~/utils/validation";

export const SAHAM_LIST_KEY = "master-saham-list";
export const SAHAM_LATEST_KEY = "master-saham-latest";
export const SAHAM_REALTIME_KEY = "master-saham-realtime";

export const sahamSchema = z.object({
  hargaJual: z
    .number("Harga jual wajib diisi")
    .int("Harga jual harus berupa bilangan bulat")
    .min(1, "Harga jual minimal Rp1")
    .max(MAX_INT32, "Harga jual maksimal Rp2.147.483.647"),
});

export type SahamSchema = z.output<typeof sahamSchema>;
export type Saham = SahamSchema & {
  hargaNominal: number;
  updatedByName: string;
  createdAt: string;
};

export interface SahamResponse {
  total: number;
  data: Saham[];
}

export type HargaSahamResponse = Pick<Saham, "hargaNominal" | "hargaJual">;

export interface HargaSahamRealtimeResponse {
  hargaRealtime: number | null;
}

export const sahamColumns: TableColumn<Saham>[] = [
  {
    accessorKey: "createdAt",
    header: "Tanggal Penetapan",
    meta: { class: { td: "tabular-nums" } },
    cell: ({ row }) => formatTimestamp(row.original.createdAt),
  },
  {
    accessorKey: "hargaNominal",
    header: "Harga Nominal",
    meta: { class: { th: "text-right", td: "text-right tabular-nums" } },
    cell: ({ row }) => formatRupiah(row.original.hargaNominal),
  },
  {
    accessorKey: "hargaJual",
    header: "Harga Jual",
    meta: { class: { th: "text-right", td: "text-right tabular-nums" } },
    cell: ({ row }) => formatRupiah(row.original.hargaJual),
  },
  {
    accessorKey: "updatedByName",
    header: "Ditetapkan Oleh",
    cell: ({ row }) => row.original.updatedByName || "—",
  },
];
