import { z } from "zod";
import { USER_ROLES, USER_STATUSES } from "@/src/lib/api-enums";
import { ApiError, apiJson, apiRequest } from "./client";

// No `server-only`: proxy.ts refreshes and verifies tokens with these.

// POST auth/login/ → {access, refresh, user} (API.md).
const loginResponseSchema = z.object({
  access: z.string().min(1),
  refresh: z.string().min(1),
  user: z.object({
    id: z.number(),
    username: z.string(),
    role: z.enum(USER_ROLES),
    status: z.enum(USER_STATUSES),
  }),
});

// POST auth/refresh/ → {access}. `refresh` only if the API starts rotating them.
const refreshResponseSchema = z.object({
  access: z.string().min(1),
  refresh: z.string().min(1).optional(),
});

export type LoginResponse = z.infer<typeof loginResponseSchema>;
export type RefreshResponse = z.infer<typeof refreshResponseSchema>;

export const loginWithPassword = (username: string, password: string, clientIp: string | null): Promise<LoginResponse> =>
  apiJson("/auth/login/", loginResponseSchema, { method: "POST", body: { username, password }, clientIp });

export const refreshTokens = (refresh: string): Promise<RefreshResponse> =>
  apiJson("/auth/refresh/", refreshResponseSchema, { method: "POST", body: { refresh } });

// true: the API still accepts this access token; false: it was revoked.
export async function verifyAccess(access: string): Promise<boolean> {
  try {
    await apiRequest("/auth/verify/", { token: access });
    return true;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return false;
    throw error;
  }
}

// Blacklists the refresh token on the API side; answers 205. Needs no access
// token, so an expired one still signs out. 400: already revoked or invalid.
export async function logoutFromApi(refresh: string): Promise<void> {
  await apiRequest("/auth/logout/", { method: "POST", body: { refresh } });
}
