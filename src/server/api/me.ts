import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { z } from "zod";
import { RELOGIN_SESSION } from "@/src/server/auth/routes";
import { readTokens } from "@/src/server/auth/session";
import { ApiError, apiJson } from "./client";

// The part of GET me/ the cabinet frame needs.
const meSummarySchema = z.object({
  username: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  // The phone's top bar shows it (TopBarFace).
  avatar: z.string().nullable().optional(),
  // With just one, the cabinet's list sends the member straight to it.
  teams: z.array(z.object({ id: z.number() })).optional(),
  projects: z.array(z.object({ id: z.number() })).optional(),
});

export type MeSummary = z.infer<typeof meSummarySchema>;

// null: the API couldn't answer, so the frame renders without the name.
export const getMe = cache(async (): Promise<MeSummary | null> => {
  const { access } = await readTokens();
  try {
    return await apiJson("/me/", meSummarySchema, { token: access });
  } catch (error) {
    // proxy.ts has just refreshed the token, so 401 means it was revoked:
    // /login verifies it, clears the cookies and shows the form.
    if (error instanceof ApiError && error.status === 401) redirect(RELOGIN_SESSION);
    console.error("GET me/ failed", error);
    return null;
  }
});
