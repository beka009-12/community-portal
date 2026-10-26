"use client";

import type { FC } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setRequestStatus } from "@/src/api/client-requests";
import { toFormFailure } from "@/src/api/errors";
import {
  getClientRequestsListQueryKey,
  getClientRequestsReadQueryKey,
  useClientRequestsProjectCreate,
} from "@/src/api/generated/endpoints/client-requests/client-requests";
import { getStatsListQueryKey } from "@/src/api/generated/endpoints/common/common";
import { getProjectsListQueryKey } from "@/src/api/generated/endpoints/projects/projects";
import { ClientRequestDetailStatus as Status } from "@/src/api/generated/models";
import form from "@/src/ui/form/form.module.scss";

type Tone = "main" | "ghost" | "danger";
type Step = ({ kind: "status"; to: Status } | { kind: "project" }) & { label: string; tone: Tone };

const TONE_CLASS: Record<Tone, string> = {
  main: form.button,
  ghost: `${form.button} ${form.buttonGhost}`,
  danger: `${form.button} ${form.buttonDanger}`,
};

// API.md: New → Reviewing → Accepted or Rejected; a closed request can go
// back to review. Creating the project is what accepts a request (one
// project per request, none for a rejected one), so there's no separate
// «Принять»: it would do the same thing minus the project. At most one
// step is the main one; the other is the way back or out.
// A request with a project can't be rejected or get a second project (400),
// so it's done: reopening it would lead nowhere but back to Accepted.
function stepsFor(status: Status, hasProject: boolean): Step[] {
  const reject: Step = { kind: "status", to: Status.Rejected, label: "Отклонить", tone: "danger" };
  const reopen: Step = { kind: "status", to: Status.Reviewing, label: "Вернуть на рассмотрение", tone: "ghost" };
  if (hasProject) {
    return status === Status.Accepted ? [] : [{ kind: "status", to: Status.Accepted, label: "Принять", tone: "main" }];
  }
  switch (status) {
    case Status.New:
      return [reject, { kind: "status", to: Status.Reviewing, label: "Взять в работу", tone: "main" }];
    case Status.Reviewing:
      return [reject, { kind: "project", label: "Принять и создать проект", tone: "main" }];
    case Status.Accepted:
      return [reopen, { kind: "project", label: "Создать проект", tone: "main" }];
    case Status.Rejected:
      return [reopen];
    default:
      return [];
  }
}

interface IRequestDecisionProps {
  id: number;
  status: Status;
  hasProject: boolean;
}

// The request page's actions, in its header.
const RequestDecision: FC<IRequestDecisionProps> = ({ id, status, hasProject }) => {
  const queryClient = useQueryClient();
  // Accepted requests count as companies in stats/.
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: getClientRequestsReadQueryKey(id) }),
      queryClient.invalidateQueries({ queryKey: getClientRequestsListQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getStatsListQueryKey() }),
    ]);
  const change = useMutation({ mutationFn: (to: Status) => setRequestStatus(id, to), onSuccess: refresh });
  const create = useClientRequestsProjectCreate({
    mutation: {
      onSuccess: () => Promise.all([refresh(), queryClient.invalidateQueries({ queryKey: getProjectsListQueryKey() })]),
    },
  });

  const pending = change.isPending || create.isPending;
  const failure = change.error ?? create.error;

  const run = (step: Step) => {
    if (step.kind === "project") create.mutate({ id: String(id) });
    else change.mutate(step.to);
  };
  const busy = (step: Step) =>
    step.kind === "project" ? create.isPending : change.isPending && change.variables === step.to;

  return (
    <>
      {stepsFor(status, hasProject).map((step) => (
        <button
          key={step.label}
          type="button"
          className={TONE_CLASS[step.tone]}
          disabled={pending}
          aria-busy={busy(step)}
          onClick={() => run(step)}
        >
          {busy(step) ? "Сохраняем…" : step.label}
        </button>
      ))}
      {failure && !pending && (
        <p role="alert" className={form.error}>
          {toFormFailure(failure, []).message}
        </p>
      )}
    </>
  );
};

export default RequestDecision;
