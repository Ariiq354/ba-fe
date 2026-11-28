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
type SessionData = Awaited<ReturnType<AppAuthClient["getSession"]>>["data"];

const SESSION_CACHE_TTL_MS = 30_000;

let cachedAuthClient: AppAuthClient | undefined;
let cachedSession: { value: SessionData; expiresAt: number } | undefined;
let pendingSession: Promise<SessionData> | undefined;
let sessionCacheVersion = 0;

export function clearSessionCache() {
  sessionCacheVersion++;
  cachedSession = undefined;
  pendingSession = undefined;
}

function getAuthClient(): AppAuthClient {
  if (!cachedAuthClient) {
    const instance = createAppAuthClient(useRuntimeConfig().public.apiUrl);
    instance.$store.listen("$sessionSignal", () => {
      clearSessionCache();
    });
    instance.$store.atoms.session?.listen((state) => {
      if (!state.isPending && !state.isRefetching && !state.error) {
        cachedSession = {
          value: state.data,
          expiresAt: Date.now() + SESSION_CACHE_TTL_MS,
        };
      }
    });
    cachedAuthClient = instance;
  }
  return cachedAuthClient;
}

export const authClient = new Proxy({} as AppAuthClient, {
  get(_target, prop) {
    return Reflect.get(getAuthClient(), prop);
  },
});

export async function getSessionCached(force = false): Promise<SessionData> {
  const now = Date.now();
  if (!force && cachedSession && now < cachedSession.expiresAt) {
    return cachedSession.value;
  }

  if (!pendingSession) {
    const version = sessionCacheVersion;
    const request = (async () => {
      const { data } = await authClient.getSession();
      if (version === sessionCacheVersion) {
        cachedSession = {
          value: data,
          expiresAt: Date.now() + SESSION_CACHE_TTL_MS,
        };
        if (data) {
          authClient.hydrateSession(data);
        }
      }
      return data;
    })().finally(() => {
      if (pendingSession === request) {
        pendingSession = undefined;
      }
    });
    pendingSession = request;
  }

  return pendingSession;
}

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
