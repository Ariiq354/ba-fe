import type { TableColumn } from "@nuxt/ui";
import { z } from "zod";
import { formatIsoDate } from "~/utils/date";

export const PENGGUNA_LIST_KEY = "pengguna-list";
export const PENGGUNA_PROFILE_KEY = "pengguna-profile";

export const rolePenggunaSchema = z.enum(["admin", "user", "pj"]);

export type RolePengguna = z.output<typeof rolePenggunaSchema>;
export type StatusPenggunaFilter = "all" | "pending" | "verified";

export interface Pengguna {
  id: number;
  name: string;
  username: string | null;
  image: string;
  noHp: string;
  role: string | null;
  banned: boolean | null;
  banReason: string | null;
  namaKelompok: string;
  kodeKelompok: string;
  noAnggota: string | null;
  createdAt: string;
}

export interface PenggunaResponse {
  total: number;
  data: Pengguna[];
}

export interface VerifikasiPenggunaResponse {
  noAnggota: string;
}

export interface UserProfile {
  name: string;
  image: string | null;
  noHp: string | null;
  nik: string | null;
  namaBank: string | null;
  noRekening: string | null;
  pemilikRekening: string | null;
  jalan: string | null;
  idProvinsi: string | null;
  idKabupatenKota: string | null;
  idKecamatan: string | null;
  idDesaKelurahan: string | null;
}

export const profileSchema = z.object({
  avatar: z
    .file()
    .max(5 * 1024 * 1024, "Ukuran foto profil maksimal 5MB")
    .mime(
      ["image/png", "image/jpeg", "image/jpg", "image/webp"],
      "Format foto profil harus PNG, JPEG, JPG, atau WebP",
    )
    .nullish(),
  avatarUrl: z.string().optional(),
  name: z.string().trim().min(1, "Nama wajib diisi"),
  noHp: z.string().trim().optional(),
  nik: z.string().trim().optional(),
  namaBank: z.string().trim().optional(),
  noRekening: z.string().trim().optional(),
  pemilikRekening: z.string().trim().optional(),
  jalan: z.string().trim().optional(),
  idProvinsi: z.string().optional(),
  idKabupatenKota: z.string().optional(),
  idKecamatan: z.string().optional(),
  idDesaKelurahan: z.string().optional(),
});

export type ProfileForm = z.output<typeof profileSchema>;

export const statusFilterOptions = [
  { label: "Semua status", value: "all" },
  { label: "Menunggu verifikasi", value: "pending" },
  { label: "Terverifikasi", value: "verified" },
];

// Match the backend's verification marker; other bans cannot be verified.
const pendingVerificationBanReason = "Pengguna belum terverifikasi";

export function getPenggunaStatus(pengguna: Pick<Pengguna, "banned" | "banReason">) {
  if (pengguna.banned !== true) return "verified";
  return pengguna.banReason === pendingVerificationBanReason ? "pending" : "banned";
}

export function canChangePenggunaRole(
  pengguna: Pick<Pengguna, "banned" | "noAnggota">,
  role: RolePengguna,
) {
  return pengguna.banned !== true && (role !== "pj" || !!pengguna.noAnggota);
}

export const statusPenggunaLabels = {
  pending: { label: "Menunggu verifikasi", color: "warning" },
  verified: { label: "Terverifikasi", color: "success" },
  banned: { label: "Diblokir", color: "error" },
} as const;

const roleLabels: Record<string, string> = {
  admin: "Admin",
  user: "Anggota",
  pj: "PJ Kelompok",
};

export const rolePenggunaOptions = rolePenggunaSchema.options.map((value) => ({
  label: roleLabels[value],
  value,
}));

export function formatPenggunaRole(role: string | null) {
  if (!role) return "Anggota";
  return roleLabels[role] ?? role;
}

export const penggunaColumns: TableColumn<Pengguna>[] = [
  { accessorKey: "name", header: "Pengguna" },
  {
    accessorKey: "noAnggota",
    header: "Nomor Anggota",
    meta: { class: { td: "tabular-nums" } },
    cell: ({ row }) => row.original.noAnggota || "—",
  },
  { id: "kelompok", header: "Kelompok" },
  { accessorKey: "role", header: "Role", cell: ({ row }) => formatPenggunaRole(row.original.role) },
  { id: "status", header: "Status" },
  {
    accessorKey: "createdAt",
    header: "Tanggal Daftar",
    meta: { class: { td: "tabular-nums" } },
    cell: ({ row }) => formatIsoDate(row.original.createdAt),
  },
  { id: "pengelolaan", header: "Aksi" },
];
