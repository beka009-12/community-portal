"use client";

import type { FC } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { setRequestStatus } from "@/src/api/client-requests";
import { toFormFailure } from "@/src/api/errors";
import {
  getClientRequestsListQueryKey,
  getClientRequestsReadQueryKey,
} from "@/src/api/generated/endpoints/client-requests/client-requests";
import { getStatsListQueryKey } from "@/src/api/generated/endpoints/common/common";
import { ClientRequestDetailStatus as Status } from "@/src/api/generated/models";
import form from "@/src/ui/form/form.module.scss";

interface IStep {
  to: Status;
  label: string;
  tone: "main" | "ghost" | "danger";
}

// API.md: New → Reviewing → Accepted or Rejected. A closed request can go
// back to review, in case it was closed by mistake.
const STEPS: Record<Status, IStep[]> = {
  [Status.New]: [
    { to: Status.Reviewing, label: "Взять в работу", tone: "main" },
    { to: Status.Rejected, label: "Отклонить", tone: "danger" },
  ],
  [Status.Reviewing]: [
    { to: Status.Accepted, label: "Принять", tone: "main" },
    { to: Status.Rejected, label: "Отклонить", tone: "danger" },
  ],
  [Status.Accepted]: [{ to: Status.Reviewing, label: "Вернуть на рассмотрение", tone: "ghost" }],
  [Status.Rejected]: [{ to: Status.Reviewing, label: "Вернуть на рассмотрение", tone: "ghost" }],
};

const TONE_CLASS: Record<IStep["tone"], string> = {
  main: form.button,
  ghost: `${form.button} ${form.buttonGhost}`,
  danger: `${form.button} ${form.buttonDanger}`,
};

interface IRequestStatusProps {
  id: number;
  status: Status;
}

const RequestStatus: FC<IRequestStatusProps> = ({ id, status }) => {
  const choices = useChoices();
  const queryClient = useQueryClient();
  const change = useMutation({
    mutationFn: (to: Status) => setRequestStatus(id, to),
    // Accepted requests count as companies in stats/.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: getClientRequestsReadQueryKey(id) }),
        queryClient.invalidateQueries({ queryKey: getClientRequestsListQueryKey() }),
        queryClient.invalidateQueries({ queryKey: getStatsListQueryKey() }),
      ]),
  });

  const move = async (to: Status) => {
    try {
      await change.mutateAsync(to);
    } catch {
      // Shown below from change.error.
    }
  };

  return (
    <div className={form.stack}>
      <p>
        Сейчас: <strong>{choiceLabel(choices.data?.client_request_statuses, status)}</strong>
      </p>
      {change.isError && (
        <p role="alert" className={form.alert}>
          {toFormFailure(change.error, []).message}
        </p>
      )}
      <div className={form.confirm}>
        {STEPS[status].map((step) => (
          <button
            key={step.to}
            type="button"
            className={TONE_CLASS[step.tone]}
            disabled={change.isPending}
            aria-busy={change.isPending && change.variables === step.to}
            onClick={() => void move(step.to)}
          >
            {change.isPending && change.variables === step.to ? "Сохраняем…" : step.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default RequestStatus;
