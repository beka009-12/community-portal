import type { UserRole } from "@/src/lib/api-enums";
import { LOGIN_PATH, homeFor } from "./routes";

// Refresh a little before expiry, so a request never leaves with a token
// that dies on the way to the API.
export const REFRESH_MARGIN_MS = 30_000;

export type Area = "welcome" | "login" | "account" | "admin" | "other";

export function areaOf(pathname: string): Area {
  if (pathname === "/") return "welcome";
  if (pathname === "/login") return "login";
  if (pathname === "/account" || pathname.startsWith("/account/")) return "account";
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return "admin";
  return "other";
}

// The caller checks that a refresh token exists.
export const needsRefresh = (accessExpiresAt: number | null, now: number): boolean =>
  accessExpiresAt === null || accessExpiresAt - now < REFRESH_MARGIN_MS;

export type Access =
  | { kind: "allow" }
  | { kind: "redirect"; to: string }
  // Signed in and on /login: confirm the token with the API before sending
  // them home, or a revoked token would bounce between /login and /account.
  | { kind: "verify"; home: string };

const ALLOW: Access = { kind: "allow" };

// role: from a valid mc_session; hasAccess: an access token is present.
export function decideAccess(area: Area, role: UserRole | null, hasAccess: boolean): Access {
  const signedIn = hasAccess ? role : null;
  switch (area) {
    case "welcome":
      return signedIn ? { kind: "redirect", to: homeFor(signedIn) } : ALLOW;
    case "login":
      return signedIn ? { kind: "verify", home: homeFor(signedIn) } : ALLOW;
    case "account":
      return signedIn ? ALLOW : { kind: "redirect", to: LOGIN_PATH };
    case "admin":
      if (!signedIn) return { kind: "redirect", to: LOGIN_PATH };
      return signedIn === "Admin" ? ALLOW : { kind: "redirect", to: homeFor(signedIn) };
    default:
      return ALLOW;
  }
}
