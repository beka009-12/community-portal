"use client";

import type { FC } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { toFormFailure } from "@/src/api/errors";
import {
  getClientRequestsListQueryKey,
  getClientRequestsReadQueryKey,
  useClientRequestsProjectCreate,
} from "@/src/api/generated/endpoints/client-requests/client-requests";
import { getStatsListQueryKey } from "@/src/api/generated/endpoints/common/common";
import { getProjectsListQueryKey } from "@/src/api/generated/endpoints/projects/projects";
import { ClientRequestDetailStatus as Status, type ProjectShort } from "@/src/api/generated/models";
import facts from "@/src/components/projects-sections/ProjectView.module.scss";
import form from "@/src/ui/form/form.module.scss";

interface IRequestProjectProps {
  id: number;
  status: Status;
  project?: ProjectShort | null;
}

// API.md: one project per request, none for a rejected one. The new project
// gets its team, members and cover on its own page.
const RequestProject: FC<IRequestProjectProps> = ({ id, status, project }) => {
  const queryClient = useQueryClient();
  const create = useClientRequestsProjectCreate({
    mutation: {
      // The request becomes Accepted, so it counts as a company in stats/.
      onSuccess: () =>
        Promise.all([
          queryClient.invalidateQueries({ queryKey: getClientRequestsReadQueryKey(id) }),
          queryClient.invalidateQueries({ queryKey: getClientRequestsListQueryKey() }),
          queryClient.invalidateQueries({ queryKey: getProjectsListQueryKey() }),
          queryClient.invalidateQueries({ queryKey: getStatsListQueryKey() }),
        ]),
    },
  });

  if (project?.id !== undefined) {
    return (
      <dl className={facts.facts}>
        <div>
          <dt>Проект создан</dt>
          <dd>
            <Link href={`/admin/projects/${project.id}`}>{project.name}</Link>
          </dd>
        </div>
      </dl>
    );
  }

  if (status === Status.Rejected) return <p>Заявка отклонена: чтобы создать проект, верните её на рассмотрение.</p>;

  return (
    <div className={form.stack}>
      {create.isError && (
        <p role="alert" className={form.alert}>
          {toFormFailure(create.error, []).message}
        </p>
      )}
      <div>
        <button
          type="button"
          className={form.button}
          disabled={create.isPending}
          aria-busy={create.isPending}
          onClick={() => create.mutate({ id: String(id) })}
        >
          {create.isPending ? "Создаём…" : "Создать проект"}
        </button>
      </div>
    </div>
  );
};

export default RequestProject;
