import type { statement } from "~/utils/permissions";
import { adminClient, inferAdditionalFields, usernameClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/vue";
import { ac, roles } from "~/utils/permissions";

function createAppAuthClient(baseURL: string) {
  return createAuthClient({
    baseURL,
    fetchOptions: {
      credentials: "include",
    },
    plugins: [
      usernameClient(),
      adminClient({ ac, roles }),
      inferAdditionalFields({
        user: {
          noHp: {
            type: "string",
            required: true,
            input: true,
          },
          idKelompok: {
            type: "number",
            required: true,
            input: true,
          },
        },
      }),
    ],
  });
}

type AppAuthClient = ReturnType<typeof createAppAuthClient>;

let authClientInstance: AppAuthClient | undefined;

export const authClient = new Proxy({} as AppAuthClient, {
  get(_target, prop) {
    authClientInstance ??= createAppAuthClient(useRuntimeConfig().public.apiUrl);
    return Reflect.get(authClientInstance, prop);
  },
});

type RoleName = keyof typeof roles;
type Resource = keyof typeof statement;
type Action<R extends Resource> = (typeof statement)[R][number];
type PermissionRequest = Parameters<
  AppAuthClient["admin"]["checkRolePermission"]
>[0]["permissions"];

export function parseUserId(id: string | number | null | undefined): number | undefined {
  if (id === null || id === undefined || id === "") return undefined;
  const parsed = Number(id);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function isRegisteredRole(role: string): role is RoleName {
  return Object.hasOwn(roles, role);
}

function parseRoles(role: string | null | undefined): RoleName[] {
  return (role?.split(",") ?? []).map((value) => value.trim()).filter(isRegisteredRole);
}

export function hasRole(role: string | null | undefined, target: RoleName) {
  return parseRoles(role).includes(target);
}

export function can<R extends Resource>(
  role: string | null | undefined,
  resource: R,
  action: Action<R>,
) {
  const permissions: PermissionRequest = { [resource]: [action] };
  return parseRoles(role).some((roleName) =>
    authClient.admin.checkRolePermission({
      role: roleName,
      permissions,
    }),
  );
}
