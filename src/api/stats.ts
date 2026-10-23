import { useQuery } from "@tanstack/react-query";
import { getStatsListQueryKey } from "./generated/endpoints/common/common";
import { customInstance } from "./index";

// GET stats/ (API.md). Companies count accepted requests only.
export interface Stats {
  members_count: number;
  teams_count: number;
  projects_count: number;
  companies_count: number;
}

// The schema doesn't describe this response, so orval types it as void:
// same URL and cache key, typed by hand.
export const useStats = () =>
  useQuery({
    queryKey: getStatsListQueryKey(),
    queryFn: ({ signal }) => customInstance<Stats>({ url: "/stats/", method: "GET", signal }),
  });
