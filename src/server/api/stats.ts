import "server-only";
import { cacheLife } from "next/cache";
import { z } from "zod";
import type { Stats } from "@/src/api/stats";
import { apiJson } from "./client";

const statsSchema: z.ZodType<Stats> = z.object({
  members_count: z.number(),
  teams_count: z.number(),
  projects_count: z.number(),
  companies_count: z.number(),
});

// Same numbers for every guest: cached, so the welcome page stays in the static shell.
// null: the API couldn't answer, the page hides the block instead of showing zeros.
export async function getStats(): Promise<Stats | null> {
  "use cache";
  cacheLife("minutes");
  try {
    return await apiJson("/stats/", statsSchema);
  } catch (error) {
    console.error("GET stats/ failed", error);
    return null;
  }
}
