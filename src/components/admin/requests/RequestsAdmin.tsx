"use client";

import type { FC } from "react";
import { keepPreviousData, useQueries } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import {
  getClientRequestsListQueryOptions,
  useClientRequestsList,
} from "@/src/api/generated/endpoints/client-requests/client-requests";
import { ClientRequestListStatus } from "@/src/api/generated/models";
import PortalPager from "@/src/components/portal/PortalPager";
import PortalRows from "@/src/components/portal/PortalRows";
import type { TagTone } from "@/src/components/portal/Tag";
import { FilterPills, PillSearch, Toolbar } from "@/src/components/portal/Toolbar";
import { formatDay } from "@/src/lib/resume-format";
import { FormSkeleton } from "@/src/ui/form/LoadState";
import ListError from "../ListError";
import { useListParams } from "../use-list-params";

const FILTERS = ["search", "status"] as const;
const STATUSES = Object.values(ClientRequestListStatus);
const ALL = "all";

// New ones ask for action; closed ones step back.
export const REQUEST_STATUS_TONE: Record<ClientRequestListStatus, TagTone> = {
  New: "accent",
  Reviewing: "soft",
  Accepted: "quiet",
  Rejected: "quiet",
};

// Requests come from the public contact form; the admin only moves them
// through the statuses.
const RequestsAdmin: FC = () => {
  const { values, page, set, setPage } = useListParams(FILTERS);
  const choices = useChoices();
  const requests = useClientRequestsList(
    {
      search: values.search || undefined,
      status: values.status || undefined,
      page: page > 1 ? page : undefined,
    },
    { query: { placeholderData: keepPreviousData } },
  );
  // The «Новые» count is the rail badge's query too; FilterPills waits for hydration.
  const all = useClientRequestsList();
  const counts = useQueries({ queries: STATUSES.map((status) => getClientRequestsListQueryOptions({ status })) });
  const filtered = Object.values(values).some(Boolean);
  const current = values.status === "" ? ALL : STATUSES.find((status) => status === values.status) ?? null;

  const list = () => {
    if (requests.isPending) return <FormSkeleton rows={6} />;
    if (requests.isError) {
      return (
        <ListError error={requests.error} page={page} onFirstPage={() => setPage(1)} onRetry={() => void requests.refetch()} />
      );
    }
    return (
      <div aria-busy={requests.isFetching}>
        <PortalRows
          rows={requests.data.results.map((request) => ({
            key: request.id ?? request.title,
            href: `/admin/requests/${request.id}`,
            title: request.title,
            subtitle: `${request.company} · ${request.name}`,
            fallback: request.company.charAt(0).toUpperCase() || "?",
            square: true,
            meta: request.created_at ? formatDay(request.created_at) : "",
            tag: request.status
              ? { text: choiceLabel(choices.data?.client_request_statuses, request.status), tone: REQUEST_STATUS_TONE[request.status] }
              : undefined,
          }))}
          empty={filtered ? "Ничего не нашли. Измените поиск или фильтр." : "Заявок пока нет. Они приходят с формы на сайте."}
          footer={<PortalPager page={page} count={requests.data.count} onPage={setPage} />}
        />
      </div>
    );
  };

  return (
    <>
      <Toolbar>
        <FilterPills
          label="Статус заявки"
          value={current}
          options={[
            { value: ALL, label: "Все", count: all.data?.count },
            ...STATUSES.map((status, index) => ({
              value: status,
              label: choiceLabel(choices.data?.client_request_statuses, status),
              count: counts[index]?.data?.count,
            })),
          ]}
          onChange={(status) => set({ status: status === ALL ? "" : status })}
        />
        <PillSearch
          label="Поиск"
          placeholder="Компания, имя или тема"
          value={values.search}
          onSearch={(search) => set({ search })}
        />
      </Toolbar>
      {list()}
    </>
  );
};

export default RequestsAdmin;
