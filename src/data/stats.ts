// Shape of GET /api/{lang}/stats/ (API.md). Mock numbers until the new API
// ships; then the welcome page reads the real endpoint instead.
import type { Stats } from "@/src/api/stats";

export type { Stats };

export const MOCK_STATS: Stats = {
  members_count: 48,
  teams_count: 6,
  projects_count: 14,
  companies_count: 9,
};
