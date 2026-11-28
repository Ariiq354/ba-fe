import type { TableColumn } from "@nuxt/ui";
import { z } from "zod";
import { positiveIntSchema } from "~/utils/validation";

export const MASTER_INPUT_TRANSAKSI_LIST_KEY = "master-input-transaksi-list";

const akunIdSchema = positiveIntSchema("Pilih akun", { minMessage: "Pilih akun" });

export const masterInputTransaksiSchema = z
  .object({
    nama: z.string("Nama wajib diisi").trim().min(1, "Nama wajib diisi"),
    akunDebitId: akunIdSchema,
    akunKreditId: akunIdSchema,
    isActive: z.boolean(),
  })
  .refine((data) => data.akunDebitId !== data.akunKreditId, {
    message: "Akun debit dan kredit tidak boleh sama",
    path: ["akunKreditId"],
  });

export type MasterInputTransaksiSchema = z.output<typeof masterInputTransaksiSchema>;

export interface MasterInputTransaksi extends MasterInputTransaksiSchema {
  id: number;
  kodeAkunDebit: string;
  namaAkunDebit: string;
  kodeAkunKredit: string;
  namaAkunKredit: string;
}

export interface MasterInputTransaksiResponse {
  total: number;
  data: MasterInputTransaksi[];
}

export function initMasterInputTransaksiFormdata(template?: MasterInputTransaksi) {
  return {
    nama: template?.nama ?? "",
    akunDebitId: template?.akunDebitId,
    akunKreditId: template?.akunKreditId,
    isActive: template?.isActive ?? true,
  };
}

export function getMasterInputTransaksiChanges(
  data: MasterInputTransaksiSchema,
  template: MasterInputTransaksi,
) {
  const changes: Partial<MasterInputTransaksiSchema> = {};
  if (data.nama !== template.nama) changes.nama = data.nama;
  if (data.akunDebitId !== template.akunDebitId) changes.akunDebitId = data.akunDebitId;
  if (data.akunKreditId !== template.akunKreditId) changes.akunKreditId = data.akunKreditId;
  if (data.isActive !== template.isActive) changes.isActive = data.isActive;
  return changes;
}

export type StatusFilter = "all" | "active" | "inactive";

export const statusFilterOptions = [
  { label: "Semua status", value: "all" },
  { label: "Aktif", value: "active" },
  { label: "Nonaktif", value: "inactive" },
];

export const masterInputTransaksiColumns: TableColumn<MasterInputTransaksi>[] = [
  { accessorKey: "nama", header: "Nama" },
  { accessorKey: "namaAkunDebit", header: "Akun Debit" },
  { accessorKey: "namaAkunKredit", header: "Akun Kredit" },
  { accessorKey: "isActive", header: "Status" },
];
