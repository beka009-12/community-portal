import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { UserRole } from "@/src/lib/api-enums";
import { LOGIN_PATH, homeFor } from "./routes";
import { readSession } from "./session";
import type { SessionPayload } from "./session-token";

// The real guard: proxy.ts only redirects optimistically, and the API checks
// every call again anyway. No roles = any signed-in member. A member who
// opens a section that isn't theirs goes home, not to the login form.
export const requireRole = cache(async (...roles: UserRole[]): Promise<SessionPayload> => {
  const session = await readSession();
  if (!session) redirect(LOGIN_PATH);
  if (roles.length > 0 && !roles.includes(session.role)) redirect(homeFor(session.role));
  return session;
});

export const requireAdmin = (): Promise<SessionPayload> => requireRole("Admin");
