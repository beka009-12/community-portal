import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMeNotificationsListQueryKey,
  useMeNotificationsPartialUpdate,
  useMeNotificationsReadAllCreate,
} from "./generated/endpoints/me/me";
import type { MeNotificationsList200 } from "./generated/models";
import { customInstance } from "./index";

// No WebSocket (API.md): the list is polled once a minute while the page is
// open, and again when the tab comes back.
const POLL_MS = 60_000;

// The schema lists only ?page=; API.md adds ?is_read= and ?type=.
export interface INotificationFilters {
  is_read?: boolean;
  type?: string;
  page?: number;
}

export const useNotifications = (filters: INotificationFilters) =>
  useQuery({
    queryKey: [...getMeNotificationsListQueryKey(), filters],
    queryFn: ({ signal }) =>
      customInstance<MeNotificationsList200>({ url: "/me/notifications/", method: "GET", params: filters, signal }),
    refetchInterval: POLL_MS,
    refetchOnWindowFocus: true,
    placeholderData: keepPreviousData,
  });

// The bell's number: `count` of the unread ones (API.md).
export const useUnreadNotifications = () => useNotifications({ is_read: false });

const useRefreshNotifications = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: getMeNotificationsListQueryKey() });
};

export const useMarkNotificationRead = () => {
  const refresh = useRefreshNotifications();
  return useMeNotificationsPartialUpdate({ mutation: { onSuccess: refresh } });
};

export const useMarkAllNotificationsRead = () => {
  const refresh = useRefreshNotifications();
  return useMeNotificationsReadAllCreate({ mutation: { onSuccess: refresh } });
};
