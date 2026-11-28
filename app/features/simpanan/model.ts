import type { TableColumn } from "@nuxt/ui";
import { z } from "zod";
import { formatDate } from "~/utils/date";
import { formatRupiah } from "~/utils/format";
import { positiveIntSchema } from "~/utils/validation";

const positiveInteger = positiveIntSchema("Pilih anggota");
export const paymentMethods = ["Transfer", "Tunai"] as const;
export const sharePaymentMethods = [...paymentMethods, "Tabungan"] as const;
export const paymentMethodOptions = [
  { label: "Transfer", value: "Transfer" as const },
  { label: "Tunai", value: "Tunai" as const },
];
export const sharePaymentMethodOptions = [
  ...paymentMethodOptions,
  { label: "Tabungan", value: "Tabungan" as const },
];
const paymentMethodSchema = z.enum(paymentMethods, "Pilih metode pembayaran");
const amountSchema = positiveIntSchema("Nominal wajib diisi");
const commonFields = {
  userId: positiveInteger,
  keterangan: z.string().trim(),
};

export const setoranTabunganSchema = z.object({
  ...commonFields,
  metodePembayaran: paymentMethodSchema,
  nilaiTransaksi: amountSchema,
});
export const penarikanSchema = z.object({
  ...commonFields,
  metodePembayaran: paymentMethodSchema,
  nilaiTransaksi: amountSchema,
});
export const setoranSahamSchema = z.object({
  ...commonFields,
  metodePembayaran: z.enum(sharePaymentMethods, "Pilih metode pembayaran"),
  jumlahSaham: amountSchema,
});

export type SetoranTabungan = z.output<typeof setoranTabunganSchema>;
export type PembelianSaham = z.output<typeof setoranSahamSchema>;
export type PenarikanTabungan = z.output<typeof penarikanSchema>;
export type JenisPengajuan = "tabungan" | "saham" | "penarikan";
export type StatusMutasi = "pending" | "approved" | "rejected";
export type MutasiScope = "member" | "members";

export interface SaldoSimpanan {
  saldoTabungan: number;
  jumlahSaham: number;
  saldoEfektif: number;
  jumlahSahamEfektif: number;
}

export interface AnggotaSimpanan {
  id: number;
  name: string;
  noAnggota: string | null;
  namaKelompok: string;
}
export interface AnggotaOptionsResponse {
  data: AnggotaSimpanan[];
}
export interface HargaSaham {
  hargaJual: number;
  hargaNominal: number;
}

export interface MutasiSimpanan {
  id: number;
  kodeTransaksi: string;
  userId: number;
  metodePembayaran: (typeof paymentMethods)[number];
  jenisSimpanan: "tabungan" | "saham";
  jenisTransaksi: "setoran" | "penarikan";
  nilaiTransaksi: number;
  jumlahSaham: number;
  hargaPerSaham: number;
  hargaNominalPerSaham: number;
  agioSaham: number;
  saldoSetelahTransaksi: number | null;
  jumlahSahamSetelahTransaksi: number | null;
  tanggalTransaksi: string;
  statusApproved: StatusMutasi;
  alasanPenolakan: string | null;
  keterangan: string | null;
  createdBy: number;
  approvedAt: string | null;
  createdAt: string;
  memberName: string;
  creatorName: string;
  approverName: string | null;
}
export interface MutasiResponse {
  total: number;
  data: MutasiSimpanan[];
}

export const statusMutasiLabels = {
  pending: { label: "Menunggu", color: "warning" },
  approved: { label: "Disetujui", color: "success" },
  rejected: { label: "Ditolak", color: "error" },
} as const;

export const statusMutasiOptions = [
  { label: "Semua status", value: "all" },
  ...Object.entries(statusMutasiLabels).map(([value, item]) => ({ label: item.label, value })),
];
export const jenisTransaksiOptions = [
  { label: "Semua transaksi", value: "all" },
  { label: "Setoran", value: "setoran" },
  { label: "Penarikan", value: "penarikan" },
];
export const jenisSimpananOptions = [
  { label: "Semua simpanan", value: "all" },
  { label: "Tabungan", value: "tabungan" },
  { label: "Saham", value: "saham" },
];
export const pengajuanJenisList: readonly JenisPengajuan[] = ["tabungan", "saham", "penarikan"];

export const pengajuanLabels = {
  tabungan: {
    title: "Setor Tabungan",
    icon: "i-tabler-wallet",
  },
  saham: {
    title: "Beli Saham",
    icon: "i-tabler-chart-candle",
  },
  penarikan: {
    title: "Tarik Tabungan",
    icon: "i-tabler-cash-banknote",
  },
} as const;

export function getAnggotaOptions(anggota: AnggotaSimpanan[]) {
  return anggota.map((item) => ({
    label: `${item.name} · ${item.namaKelompok}`,
    value: item.id,
    disabled: !item.noAnggota?.trim(),
  }));
}

// Rows must come from the backend's access-scoped mutasi list.
export function canCancelMutasi(
  mutasi: Pick<MutasiSimpanan, "statusApproved" | "userId" | "createdBy">,
  actorId: number | undefined,
) {
  return (
    actorId !== undefined &&
    mutasi.statusApproved === "pending" &&
    (mutasi.userId === actorId || mutasi.createdBy === actorId)
  );
}

export const mutasiColumns: TableColumn<MutasiSimpanan>[] = [
  { accessorKey: "kodeTransaksi", header: "Kode Transaksi" },
  {
    accessorKey: "tanggalTransaksi",
    header: "Tanggal",
    meta: { class: { td: "tabular-nums" } },
    cell: ({ row }) => formatDate(row.original.tanggalTransaksi),
  },
  { accessorKey: "memberName", header: "Anggota" },
  {
    accessorKey: "jenisTransaksi",
    header: "Transaksi",
    cell: ({ row }) => (row.original.jenisTransaksi === "setoran" ? "Setoran" : "Penarikan"),
  },
  {
    accessorKey: "jenisSimpanan",
    header: "Simpanan",
    cell: ({ row }) => (row.original.jenisSimpanan === "tabungan" ? "Tabungan" : "Saham"),
  },
  {
    accessorKey: "nilaiTransaksi",
    header: "Nominal",
    meta: { class: { th: "text-right", td: "text-right tabular-nums" } },
    cell: ({ row }) => formatRupiah(row.original.nilaiTransaksi),
  },
  { accessorKey: "metodePembayaran", header: "Metode" },
  { accessorKey: "statusApproved", header: "Status" },
  { accessorKey: "creatorName", header: "Diinput Oleh" },
  {
    accessorKey: "approverName",
    header: "Diproses Oleh",
    cell: ({ row }) => row.original.approverName || "—",
  },
];
