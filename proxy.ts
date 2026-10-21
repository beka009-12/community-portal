import { NextResponse, type NextRequest } from "next/server";
import { refreshTokens, verifyAccess } from "@/src/server/api/auth";
import { ApiError } from "@/src/server/api/client";
import {
  ACCESS_COOKIE,
  AUTH_COOKIES,
  REFRESH_COOKIE,
  SESSION_COOKIE,
  authCookieOptions,
} from "@/src/server/auth/cookies";
import { jwtExpiresAt } from "@/src/server/auth/jwt";
import { areaOf, decideAccess, needsRefresh } from "@/src/server/auth/proxy-decision";
import { signToken, verifyToken, type SessionPayload } from "@/src/server/auth/session-token";

interface CookieWrite {
  name: string;
  value: string;
  expiresAt: number;
}

const secret = (): string => process.env.AUTH_SECRET ?? "";

// "expired": the API refused the refresh token. null: it couldn't be
// reached, so keep the cookies and let the page show its own error.
async function refreshSession(refresh: string, session: SessionPayload): Promise<CookieWrite[] | "expired" | null> {
  try {
    const tokens = await refreshTokens(refresh);
    const writes: CookieWrite[] = [
      { name: ACCESS_COOKIE, value: tokens.access, expiresAt: jwtExpiresAt(tokens.access) ?? session.exp },
    ];
    if (tokens.refresh) {
      const exp = jwtExpiresAt(tokens.refresh) ?? session.exp;
      writes.push(
        { name: REFRESH_COOKIE, value: tokens.refresh, expiresAt: exp },
        { name: SESSION_COOKIE, value: await signToken({ ...session, exp }, secret()), expiresAt: exp },
      );
    }
    return writes;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 400 || error.status === 401)) return "expired";
    console.error("Token refresh failed", error);
    return null;
  }
}

// null: the API couldn't answer.
async function stillValid(access: string): Promise<boolean | null> {
  try {
    return await verifyAccess(access);
  } catch {
    return null;
  }
}

// Rebuilds the Cookie header, so this very request (the page, a Server
// Action, the /bff route) already sees refreshed or cleared cookies.
function forward(request: NextRequest, jar: Map<string, string>): NextResponse {
  const headers = new Headers(request.headers);
  headers.set("cookie", [...jar].map(([name, value]) => `${name}=${encodeURIComponent(value)}`).join("; "));
  return NextResponse.next({ request: { headers } });
}

// Keeps the access token fresh and redirects optimistically. The real guard
// is requireRole() in the layouts, and the API checks every call again.
export async function proxy(request: NextRequest) {
  const now = Date.now();
  const jar = new Map(request.cookies.getAll().map((cookie) => [cookie.name, cookie.value]));
  const session = await verifyToken(jar.get(SESSION_COOKIE), secret(), now);
  // Auth cookies without a valid signed session are leftovers: drop them.
  let clear = !session && AUTH_COOKIES.some((name) => jar.has(name));
  let writes: CookieWrite[] = [];

  const access = jar.get(ACCESS_COOKIE);
  const refresh = jar.get(REFRESH_COOKIE);
  if (session && refresh && needsRefresh(access ? jwtExpiresAt(access) : null, now)) {
    const result = await refreshSession(refresh, session);
    if (result === "expired") clear = true;
    else if (result) writes = result;
  }

  for (const { name, value } of writes) jar.set(name, value);
  if (clear) AUTH_COOKIES.forEach((name) => jar.delete(name));

  const role = clear ? null : (session?.role ?? null);
  const decision = decideAccess(areaOf(request.nextUrl.pathname), role, jar.has(ACCESS_COOKIE));
  let target = decision.kind === "redirect" ? decision.to : null;

  if (decision.kind === "verify") {
    const valid = await stillValid(jar.get(ACCESS_COOKIE) ?? "");
    if (valid) target = decision.home;
    if (valid === false) {
      clear = true;
      AUTH_COOKIES.forEach((name) => jar.delete(name));
    }
  }

  const response = target ? NextResponse.redirect(new URL(target, request.url)) : forward(request, jar);
  if (clear) AUTH_COOKIES.forEach((name) => response.cookies.delete(name));
  else {
    for (const { name, value, expiresAt } of writes) {
      response.cookies.set(name, value, authCookieOptions(expiresAt));
    }
  }
  return response;
}

// /bff too: requests from the browser must leave with a fresh token.
export const config = { matcher: ["/", "/login", "/account/:path*", "/admin/:path*", "/bff/:path*"] };
