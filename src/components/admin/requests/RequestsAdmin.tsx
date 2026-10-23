"use client";

import type { FC } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useClientRequestsList } from "@/src/api/generated/endpoints/client-requests/client-requests";
import { ClientRequestListStatus } from "@/src/api/generated/models";
import LinkList from "@/src/components/membership/LinkList";
import { formatDay } from "@/src/lib/resume-format";
import { FormSkeleton } from "@/src/ui/form/LoadState";
import FilterSelect from "../FilterSelect";
import ListError from "../ListError";
import Pager from "../Pager";
import SearchField from "../SearchField";
import { useListParams } from "../use-list-params";
import scss from "../Admin.module.scss";

const FILTERS = ["search", "status"] as const;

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
  const filtered = Object.values(values).some(Boolean);

  const list = () => {
    if (requests.isPending) return <FormSkeleton rows={6} />;
    if (requests.isError) {
      return (
        <ListError error={requests.error} page={page} onFirstPage={() => setPage(1)} onRetry={() => void requests.refetch()} />
      );
    }
    return (
      <div aria-busy={requests.isFetching}>
        <LinkList
          items={requests.data.results.map((request) => ({
            key: request.id ?? request.title,
            href: `/admin/requests/${request.id}`,
            title: request.title,
            meta: [`${request.company} · ${request.name}`, request.created_at ? formatDay(request.created_at) : ""],
            tag: choiceLabel(choices.data?.client_request_statuses, request.status),
            accent: request.status === ClientRequestListStatus.New,
          }))}
          empty={filtered ? "Ничего не нашли. Измените поиск или фильтр." : "Заявок пока нет. Они приходят с формы на сайте."}
        />
        <Pager page={page} count={requests.data.count} onPage={setPage} />
      </div>
    );
  };

  return (
    <>
      <div className={scss.toolbar}>
        <SearchField
          id="requests-search"
          label="Поиск"
          placeholder="Компания, имя или тема"
          value={values.search}
          onSearch={(search) => set({ search })}
        />
        <FilterSelect
          id="requests-status"
          label="Статус"
          value={values.status}
          allLabel="Все статусы"
          options={Object.values(ClientRequestListStatus).map((value) => ({
            value,
            label: choiceLabel(choices.data?.client_request_statuses, value),
          }))}
          onChange={(status) => set({ status })}
        />
      </div>
      {list()}
    </>
  );
};

export default RequestsAdmin;
