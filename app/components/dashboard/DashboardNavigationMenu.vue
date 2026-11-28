<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui";
import type { ComputedRef } from "vue";
import { useApi } from "~/composables/fetch";
import { ANGSURAN_PENDING_KEY } from "~/features/angsuran/data";
import { PEMBIAYAAN_PENDING_KEY } from "~/features/pembiayaan/data";
import { PEMINDAHBUKUAN_PENDING_KEY } from "~/features/pemindahbukuan/data";
import { APPROVAL_SIMPANAN_PENDING_KEY } from "~/features/simpanan/data";
import { authClient, can, hasRole } from "~/utils/auth";

const session = authClient.useSession();
const role = computed(() => session.value.data?.user.role);

function usePendingBadge(path: string, key: string, enabled: ComputedRef<boolean>) {
  const { data, clear } = useApi<{ total: number }>(path, {
    key,
    enabled,
    watch: [enabled],
  });

  watch(enabled, (allowed) => {
    if (!allowed) clear();
  });

  return computed<NavigationMenuItem["badge"]>(() => {
    const total = data.value?.total ?? 0;
    return total > 0 ? { label: String(total), color: "warning", variant: "subtle" } : undefined;
  });
}

const canViewApproval = computed(() => can(role.value, "approvalSimpanan", "view"));
const pendingApprovalBadge = usePendingBadge(
  "/api/v1/simpanan/mutasi/pending-count",
  APPROVAL_SIMPANAN_PENDING_KEY,
  canViewApproval,
);

const canViewPemindahbukuanMutasi = computed(() =>
  can(role.value, "approvalPemindahbukuan", "view"),
);
const pendingPemindahbukuanBadge = usePendingBadge(
  "/api/v1/pemindahbukuan/pending-count",
  PEMINDAHBUKUAN_PENDING_KEY,
  canViewPemindahbukuanMutasi,
);

const canViewPembiayaanApproval = computed(() => can(role.value, "approvalPembiayaan", "view"));
const pendingPembiayaanBadge = usePendingBadge(
  "/api/v1/pembiayaan/pending-count",
  PEMBIAYAAN_PENDING_KEY,
  canViewPembiayaanApproval,
);

const canViewAngsuranApproval = computed(() => can(role.value, "approvalAngsuran", "view"));
const pendingAngsuranBadge = usePendingBadge(
  "/api/v1/angsuran/pending-count",
  ANGSURAN_PENDING_KEY,
  canViewAngsuranApproval,
);

const documentVisibility = useDocumentVisibility();
const windowFocused = useWindowFocus();

function refreshPendingApprovals() {
  if (documentVisibility.value !== "visible") return;
  const keys = [
    ...(canViewApproval.value ? [APPROVAL_SIMPANAN_PENDING_KEY] : []),
    ...(canViewPemindahbukuanMutasi.value ? [PEMINDAHBUKUAN_PENDING_KEY] : []),
    ...(canViewPembiayaanApproval.value ? [PEMBIAYAAN_PENDING_KEY] : []),
    ...(canViewAngsuranApproval.value ? [ANGSURAN_PENDING_KEY] : []),
  ];
  if (keys.length) void refreshNuxtData(keys);
}

const { pause, resume } = useIntervalFn(refreshPendingApprovals, 60_000, {
  immediate: documentVisibility.value === "visible",
});

watch(documentVisibility, (visibility) => {
  if (visibility === "visible") {
    resume();
  } else {
    pause();
  }
});

watch([windowFocused, documentVisibility], ([focused, visibility]) => {
  if (focused && visibility === "visible") refreshPendingApprovals();
});

const masterItems = computed<NavigationMenuItem[]>(() => [
  ...(can(role.value, "masterAkun", "view")
    ? [{ label: "Master Akun", to: "/dashboard/master-akun", icon: "i-tabler-book-2" }]
    : []),
  ...(can(role.value, "masterMargin", "view")
    ? [{ label: "Master Margin", to: "/dashboard/master-margin", icon: "i-tabler-percentage" }]
    : []),
  ...(can(role.value, "masterSaham", "view")
    ? [{ label: "Master Saham", to: "/dashboard/master-saham", icon: "i-tabler-coins" }]
    : []),
]);

const serviceItems = computed<NavigationMenuItem[]>(() => [
  ...(can(role.value, "simpananSaya", "view")
    ? [{ label: "Simpanan", to: "/dashboard/simpanan", icon: "i-tabler-wallet" }]
    : []),
  ...(can(role.value, "pemindahbukuan", "view")
    ? [{ label: "Pemindahbukuan", to: "/dashboard/pemindahbukuan", icon: "i-tabler-transfer" }]
    : []),
  ...(can(role.value, "pembiayaan", "view")
    ? [{ label: "Pembiayaan", to: "/dashboard/pembiayaan", icon: "i-tabler-file-invoice" }]
    : []),
  ...(can(role.value, "angsuran", "view")
    ? [{ label: "Angsuran", to: "/dashboard/angsuran", icon: "i-tabler-calendar-dollar" }]
    : []),
]);

const managementItems = computed<NavigationMenuItem[]>(() => [
  ...(canViewApproval.value
    ? [
        {
          label: "Daftar Simpanan",
          to: "/dashboard/daftar-simpanan",
          icon: "i-tabler-list-details",
          badge: pendingApprovalBadge.value,
        },
      ]
    : []),
  ...(canViewPemindahbukuanMutasi.value
    ? [
        {
          label: "Daftar Pemindahbukuan",
          to: "/dashboard/daftar-pemindahbukuan",
          icon: "i-tabler-clipboard-check",
          badge: pendingPemindahbukuanBadge.value,
        },
      ]
    : []),
  ...(canViewPembiayaanApproval.value
    ? [
        {
          label: "Daftar Pembiayaan",
          to: "/dashboard/daftar-pembiayaan",
          icon: "i-tabler-files",
          badge: pendingPembiayaanBadge.value,
        },
      ]
    : []),
  ...(canViewAngsuranApproval.value
    ? [
        {
          label: "Daftar Angsuran",
          to: "/dashboard/daftar-angsuran",
          icon: "i-tabler-calendar-check",
          badge: pendingAngsuranBadge.value,
        },
      ]
    : []),
  ...(hasRole(role.value, "admin")
    ? [
        {
          label: "Pembiayaan Eksternal",
          to: "/dashboard/pembiayaan-eksternal",
          icon: "i-tabler-building-bank",
        },
        {
          label: "Angsuran Eksternal",
          to: "/dashboard/angsuran-eksternal",
          icon: "i-tabler-cash-banknote",
        },
      ]
    : []),
]);

const monitoringItems = computed<NavigationMenuItem[]>(() => {
  if (!hasRole(role.value, "admin")) return [];

  return [
    {
      label: "Monitoring Simpanan",
      to: "/dashboard/monitoring/simpanan",
      icon: "i-tabler-wallet",
    },
    {
      label: "Monitoring Pembiayaan",
      to: "/dashboard/monitoring/pembiayaan",
      icon: "i-tabler-file-invoice",
    },
    {
      label: "Monitoring SHU",
      to: "/dashboard/monitoring/shu",
      icon: "i-tabler-report-money",
    },
  ];
});

const accountingItems = computed<NavigationMenuItem[]>(() => [
  ...(can(role.value, "jurnal", "view")
    ? [{ label: "Jurnal Transaksi", to: "/dashboard/jurnal", icon: "i-tabler-notebook" }]
    : []),
  ...(hasRole(role.value, "admin")
    ? [
        { label: "Neraca", to: "/dashboard/neraca", icon: "i-tabler-scale" },
        { label: "Laba Rugi", to: "/dashboard/laba-rugi", icon: "i-tabler-chart-bar" },
      ]
    : []),
]);

const administrationItems = computed<NavigationMenuItem[]>(() => [
  ...(can(role.value, "pengguna", "view")
    ? [{ label: "Daftar Pengguna", to: "/dashboard/users", icon: "i-tabler-users" }]
    : []),
  ...masterItems.value,
]);

const items = computed<NavigationMenuItem[][]>(() => [
  [
    { label: "Beranda", to: "/dashboard", icon: "i-tabler-layout-dashboard" },
    {
      label: "Bagi Hasil Usaha",
      to: "/dashboard/bagi-hasil-usaha",
      icon: "i-tabler-report-money",
    },
  ],
  ...(serviceItems.value.length
    ? [[{ label: "Layanan", type: "label" as const }, ...serviceItems.value]]
    : []),
  ...(managementItems.value.length
    ? [[{ label: "Pengelolaan", type: "label" as const }, ...managementItems.value]]
    : []),
  ...(monitoringItems.value.length
    ? [[{ label: "Monitoring", type: "label" as const }, ...monitoringItems.value]]
    : []),
  ...(accountingItems.value.length
    ? [[{ label: "Akuntansi", type: "label" as const }, ...accountingItems.value]]
    : []),
  ...(administrationItems.value.length
    ? [[{ label: "Administrasi", type: "label" as const }, ...administrationItems.value]]
    : []),
]);
</script>

<template>
  <UNavigationMenu orientation="vertical" :items="items" />
</template>
