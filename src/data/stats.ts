// Shape of GET /api/{lang}/stats/ (API.md). Mock numbers until the new API
// ships; then the welcome page reads the real endpoint instead.
export interface Stats {
  members_count: number;
  teams_count: number;
  projects_count: number;
  companies_count: number;
}

export const MOCK_STATS: Stats = {
  members_count: 48,
  teams_count: 6,
  projects_count: 14,
  companies_count: 9,
};
