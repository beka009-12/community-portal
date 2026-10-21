import { NextResponse, type NextRequest } from "next/server";
import type { UserRole } from "@/src/lib/api-enums";
import { homeFor } from "@/src/server/auth/routes";
import { startSession } from "@/src/server/auth/session";

// Local design checks only, while the API has no login yet: signs in with
// any role without the backend. 404 unless it's `next dev` with DEV_LOGIN=1,
// so a production build can never serve it. The tokens are fake: anything
// that asks the API for data will fail.

const SESSION_SECONDS = 8 * 60 * 60;

const base64Url = (value: object): string => Buffer.from(JSON.stringify(value)).toString("base64url");

// JWT-shaped, so jwtExpiresAt() reads `exp` and proxy.ts doesn't try to
// refresh it against the API on every request.
const fakeToken = (exp: number): string => `${base64Url({ alg: "none", typ: "JWT" })}.${base64Url({ exp, dev: true })}.dev`;

export async function GET(request: NextRequest): Promise<Response> {
  if (process.env.NODE_ENV !== "development" || process.env.DEV_LOGIN !== "1") {
    return new Response(null, { status: 404 });
  }

  const role: UserRole = request.nextUrl.searchParams.get("role") === "Member" ? "Member" : "Admin";
  const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  await startSession({ access: fakeToken(exp), refresh: fakeToken(exp), userId: 1, role });
  return NextResponse.redirect(new URL(homeFor(role), request.url));
}
