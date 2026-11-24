import { can, getSessionCached, hasRole } from "~/utils/auth";

const routeResources = {
  "master-akun": "masterAkun",
  "master-margin": "masterMargin",
  "master-saham": "masterSaham",
  jurnal: "jurnal",
  users: "pengguna",
  simpanan: "simpananSaya",
  "daftar-simpanan": "approvalSimpanan",
  pemindahbukuan: "pemindahbukuan",
  "daftar-pemindahbukuan": "approvalPemindahbukuan",
  pembiayaan: "pembiayaan",
  "daftar-pembiayaan": "approvalPembiayaan",
  angsuran: "angsuran",
  "daftar-angsuran": "approvalAngsuran",
} as const;

const adminPaths = [
  "/dashboard/pembiayaan-eksternal",
  "/dashboard/angsuran-eksternal",
  "/dashboard/neraca",
  "/dashboard/laba-rugi",
  "/dashboard/monitoring",
];

export default defineNuxtRouteMiddleware(async (to) => {
  const session = await getSessionCached();

  if (to.path === "/" || to.path === "/register") {
    if (session) {
      return navigateTo({ path: "/dashboard" });
    }
    return;
  }

  if (to.path.startsWith("/dashboard")) {
    if (!session) {
      return navigateTo({ path: "/" });
    }

    if (
      !hasRole(session.user.role, "admin") &&
      adminPaths.some((path) => to.path === path || to.path.startsWith(`${path}/`))
    ) {
      return navigateTo({ path: "/dashboard" });
    }

    for (const [route, resource] of Object.entries(routeResources)) {
      const path = `/dashboard/${route}`;
      if (
        (to.path === path || to.path.startsWith(`${path}/`)) &&
        !can(session.user.role, resource, "view")
      ) {
        return navigateTo({ path: "/dashboard" });
      }
    }
  }
});
