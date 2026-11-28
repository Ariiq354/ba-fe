import type { TableColumn } from "@nuxt/ui";
import { z } from "zod";
import { formatRupiah } from "~/utils/format";
import { MAX_INT32 } from "~/utils/validation";

export const MARGIN_LIST_KEY = "master-margin-list";

export const marginSchema = z
  .object({
    minNominal: z
      .number("Nominal minimum wajib diisi")
      .int("Harus berupa bilangan bulat")
      .min(0, "Nominal tidak boleh negatif")
      .max(MAX_INT32, "Nilai maksimal 2.147.483.647"),
    maxNominal: z
      .number("Nominal maksimum harus berupa angka")
      .int("Harus berupa bilangan bulat")
      .min(0, "Nominal tidak boleh negatif")
      .max(MAX_INT32, "Nilai maksimal 2.147.483.647")
      .nullable(),
    persenMarginTahun: z
      .number("Margin tahunan wajib diisi")
      .int("Harus berupa bilangan bulat")
      .min(0, "Margin tidak boleh negatif")
      .max(MAX_INT32, "Nilai maksimal 2.147.483.647"),
    jaminan: z.enum(["TIDAK_ADA", "ADA"]),
    biayaAkad: z
      .number("Biaya akad wajib diisi")
      .int("Harus berupa bilangan bulat")
      .min(0, "Biaya akad tidak boleh negatif")
      .max(MAX_INT32, "Nilai maksimal 2.147.483.647"),
  })
  .refine((data) => data.maxNominal === null || data.maxNominal >= data.minNominal, {
    message: "Nominal maksimum harus lebih besar atau sama dengan nominal minimum",
    path: ["maxNominal"],
  });

export type MarginSchema = z.output<typeof marginSchema>;
export type Margin = MarginSchema & {
  id: number;
};

export interface MarginResponse {
  total: number;
  data: Margin[];
}

export const initMarginFormdata: Partial<MarginSchema> = {
  minNominal: undefined,
  maxNominal: undefined,
  persenMarginTahun: undefined,
  jaminan: "TIDAK_ADA",
  biayaAkad: 0,
};

export const jaminanOptions = [
  { label: "Tidak ada", value: "TIDAK_ADA" },
  { label: "Ada", value: "ADA" },
];

export const marginColumns: TableColumn<Margin>[] = [
  {
    accessorKey: "minNominal",
    header: "Nominal Minimum",
    meta: { class: { th: "text-right", td: "text-right tabular-nums" } },
    cell: ({ row }) => formatRupiah(row.original.minNominal),
  },
  {
    accessorKey: "maxNominal",
    header: "Nominal Maksimum",
    meta: { class: { th: "text-right", td: "text-right tabular-nums" } },
    cell: ({ row }) =>
      row.original.maxNominal === null ? "Seterusnya" : formatRupiah(row.original.maxNominal),
  },
  {
    accessorKey: "persenMarginTahun",
    header: "Margin / Tahun",
    meta: { class: { th: "text-right", td: "text-right tabular-nums" } },
    cell: ({ row }) => `${row.original.persenMarginTahun}%`,
  },
  {
    accessorKey: "jaminan",
    header: "Jaminan",
    cell: ({ row }) => (row.original.jaminan === "ADA" ? "Ada" : "Tidak ada"),
  },
  {
    accessorKey: "biayaAkad",
    header: "Biaya Akad",
    meta: { class: { th: "text-right", td: "text-right tabular-nums" } },
    cell: ({ row }) => formatRupiah(row.original.biayaAkad),
  },
];
