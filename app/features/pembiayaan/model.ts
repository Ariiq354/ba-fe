import type { TableColumn } from "@nuxt/ui";
import type { StatusMutasi } from "~/features/simpanan/model";
import { z } from "zod";
import { paymentMethods } from "~/features/simpanan/model";
import { formatDate } from "~/utils/date";
import { formatRupiah } from "~/utils/format";
import { positiveIntSchema } from "~/utils/validation";

const customMarginSchema = z
  .number("Margin wajib diisi")
  .int("Margin harus berupa bilangan bulat")
  .min(0, "Margin tidak boleh negatif")
  .max(99_999, "Margin maksimal 99.999% per tahun");

export const pembiayaanSchema = z.object({
  userId: positiveIntSchema("Pilih anggota"),
  jumlahPokok: positiveIntSchema("Jumlah pokok wajib diisi"),
  jangkaWaktuBulan: positiveIntSchema("Jangka waktu wajib diisi"),
  tujuan: z.string().trim().min(1, "Tujuan pembiayaan wajib diisi"),
  metodePembayaran: z.enum(paymentMethods, "Pilih metode pencairan"),
  persenMarginTahun: customMarginSchema.optional(),
});

export function getPembiayaanSchema(requireCustomMargin: boolean) {
  return requireCustomMargin
    ? pembiayaanSchema.extend({ persenMarginTahun: customMarginSchema })
    : pembiayaanSchema;
}

export type PengajuanPembiayaan = z.output<typeof pembiayaanSchema>;
export interface SimulasiMarginResponse {
  persenMarginTahun?: number;
  jumlahMargin?: number;
}

export type StatusTransfer = "belum_transfer" | "sudah_transfer";
export type PembiayaanAction = "transfer" | "approve" | "reject" | "cancel";
export const statusTransferLabels = {
  belum_transfer: { label: "Belum Transfer", color: "warning" },
  sudah_transfer: { label: "Sudah Transfer", color: "success" },
} as const;

export interface Pembiayaan {
  id: number;
  kodeTransaksi: string;
  userId: number;
  metodePembayaran: (typeof paymentMethods)[number];
  jumlahPokok: number;
  persenMarginTahun: number;
  jumlahMargin: number;
  biayaAkad: number;
  totalPembiayaan: number;
  jangkaWaktuBulan: number;
  tujuan: string;
  tanggalPengajuan: string;
  tanggalTransfer: string | null;
  tanggalPembiayaan: string | null;
  statusTransfer: StatusTransfer;
  transferredAt: string | null;
  statusApproved: StatusMutasi;
  alasanPenolakan: string | null;
  createdBy: number;
  approvedAt: string | null;
  createdAt: string;
  memberName: string;
  creatorName: string;
  approverName: string | null;
}
export interface PembiayaanResponse {
  total: number;
  data: Pembiayaan[];
}

export interface PembiayaanOption {
  id: number;
  tujuan: string;
  totalTagihan: number;
  sisaTagihan: number;
  angsuranBulanan: number;
  sisaPembayaranBulanIni: number;
}

export interface PembiayaanOptionsResponse {
  data: PembiayaanOption[];
}

export function canProcessPembiayaan(
  item: Pick<Pembiayaan, "statusApproved" | "statusTransfer">,
  action: PembiayaanAction,
) {
  return (
    item.statusApproved === "pending" &&
    item.statusTransfer === (action === "approve" ? "sudah_transfer" : "belum_transfer")
  );
}

// Rows must come from the backend's access-scoped pembiayaan list.
export function canCancelPembiayaan(
  item: Pick<Pembiayaan, "statusApproved" | "statusTransfer" | "userId" | "createdBy">,
  actorId: number | undefined,
) {
  return (
    actorId !== undefined &&
    canProcessPembiayaan(item, "cancel") &&
    (item.userId === actorId || item.createdBy === actorId)
  );
}

export const pembiayaanColumns: TableColumn<Pembiayaan>[] = [
  { accessorKey: "kodeTransaksi", header: "Kode Transaksi" },
  {
    accessorKey: "tanggalPengajuan",
    header: "Tanggal Pengajuan",
    meta: { class: { td: "tabular-nums" } },
    cell: ({ row }) => formatDate(row.original.tanggalPengajuan),
  },
  { accessorKey: "memberName", header: "Anggota" },
  {
    accessorKey: "jumlahPokok",
    header: "Pokok",
    meta: { class: { th: "text-right", td: "text-right tabular-nums" } },
    cell: ({ row }) => formatRupiah(row.original.jumlahPokok),
  },
  {
    accessorKey: "totalPembiayaan",
    header: "Total Pokok + Margin",
    meta: { class: { th: "text-right", td: "text-right tabular-nums" } },
    cell: ({ row }) => formatRupiah(row.original.totalPembiayaan),
  },
  {
    accessorKey: "jangkaWaktuBulan",
    header: "Jangka Waktu",
    meta: { class: { td: "tabular-nums" } },
    cell: ({ row }) => `${row.original.jangkaWaktuBulan} bulan`,
  },
  { accessorKey: "metodePembayaran", header: "Pencairan" },
  { accessorKey: "statusApproved", header: "Status" },
  { accessorKey: "creatorName", header: "Diajukan Oleh" },
  {
    accessorKey: "approverName",
    header: "Diproses Oleh",
    cell: ({ row }) => row.original.approverName || "—",
  },
];
