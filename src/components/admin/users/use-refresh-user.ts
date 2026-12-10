import { useQueryClient } from "@tanstack/react-query";
import { getStatsListQueryKey } from "@/src/api/generated/endpoints/common/common";
import { getMeReadQueryKey } from "@/src/api/generated/endpoints/me/me";
import { getMembersListQueryKey } from "@/src/api/generated/endpoints/members/members";
import { getUsersListQueryKey, getUsersReadQueryKey } from "@/src/api/generated/endpoints/users/users";

// After an admin changes an account: its page and the list, plus what the
// showcase counts and shows. GET me/ too, the account may be the admin's own.
export const useRefreshUser = (id: number): (() => Promise<unknown>) => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all(
      [getUsersReadQueryKey(id), getUsersListQueryKey(), getStatsListQueryKey(), getMembersListQueryKey(), getMeReadQueryKey()].map(
        (queryKey) => queryClient.invalidateQueries({ queryKey }),
      ),
    );
};
