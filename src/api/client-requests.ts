import { useClientRequestsList } from "./generated/endpoints/client-requests/client-requests";
import { type ClientRequestDetail, type ClientRequestDetailStatus, ClientRequestListStatus } from "./generated/models";
import { customInstance } from "./index";

// PATCH is partial, but drf-yasg marks every client field required (it
// describes the serializer, not the method): the status goes alone.
export const setRequestStatus = (id: number, status: ClientRequestDetailStatus): Promise<ClientRequestDetail> =>
  customInstance<ClientRequestDetail>({ url: `/client-requests/${id}/`, method: "PATCH", data: { status } });

// The overview and the menu badge share this one request. Requests arrive
// from the public site at any time, so it looks again every minute while
// the admin is on the page.
export const useNewRequests = () =>
  useClientRequestsList({ status: ClientRequestListStatus.New }, { query: { refetchInterval: 60_000 } });
