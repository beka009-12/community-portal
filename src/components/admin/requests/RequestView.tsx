"use client";

import type { FC } from "react";
import Link from "next/link";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { isNotFound } from "@/src/api/errors";
import { useClientRequestsRead } from "@/src/api/generated/endpoints/client-requests/client-requests";
import { ClientRequestDetailStatus } from "@/src/api/generated/models";
import BackLink from "@/src/components/dashboard/BackLink";
import PageHeader from "@/src/components/dashboard/PageHeader";
import Section from "@/src/components/dashboard/Section";
import Missing from "@/src/components/membership/Missing";
import facts from "@/src/components/projects-sections/ProjectView.module.scss";
import { formatDay } from "@/src/lib/resume-format";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import RequestDecision from "./RequestDecision";

// The contact form takes the budget in som, whole numbers.
const formatBudget = (budget: number | null | undefined): string =>
  budget === null || budget === undefined ? "Не указан" : `${budget.toLocaleString("ru-RU")} сом`;

interface IRequestViewProps {
  id: number;
}

const RequestView: FC<IRequestViewProps> = ({ id }) => {
  const request = useClientRequestsRead(id);
  const choices = useChoices();

  const back = <BackLink href="/admin/requests">Заявки</BackLink>;
  if (request.isPending) return (<>{back}<FormSkeleton rows={4} /></>);
  if (request.isError) {
    return (
      <>
        {back}
        {isNotFound(request.error) ? (
          <Missing text="Такой заявки нет." backHref="/admin/requests" backLabel="К списку" />
        ) : (
          <LoadError onRetry={() => void request.refetch()} />
        )}
      </>
    );
  }

  const data = request.data;
  const status = data.status ?? ClientRequestDetailStatus.New;

  return (
    <>
      {back}
      <PageHeader
        title={data.title}
        description={[data.created_at ? `Заявка от ${formatDay(data.created_at)}` : "", choiceLabel(choices.data?.client_request_statuses, status)]
          .filter(Boolean)
          .join(" · ")}
        action={<RequestDecision id={id} status={status} hasProject={data.project?.id !== undefined} />}
      />
      <Section title="Клиент">
        <dl className={facts.facts}>
          <div>
            <dt>Имя</dt>
            <dd>{data.name}</dd>
          </div>
          <div>
            <dt>Компания</dt>
            <dd>{data.company}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${data.email}`}>{data.email}</a>
            </dd>
          </div>
          <div>
            <dt>Телефон</dt>
            <dd>
              <a href={`tel:${data.phone.replace(/[^\d+]/g, "")}`}>{data.phone}</a>
            </dd>
          </div>
        </dl>
      </Section>
      <Section
        title="Задача"
        description="Из заявки берутся название, описание и категория проекта. Принятые заявки попадают в счётчик компаний на сайте."
      >
        <dl className={facts.facts}>
          <div>
            <dt>Тип проекта</dt>
            <dd>{data.project_type}</dd>
          </div>
          <div>
            <dt>Бюджет</dt>
            <dd>{formatBudget(data.budget)}</dd>
          </div>
          {data.project?.id !== undefined && (
            <div>
              <dt>Проект</dt>
              <dd>
                <Link href={`/admin/projects/${data.project.id}`}>{data.project.name}</Link>
              </dd>
            </div>
          )}
        </dl>
        <p className={facts.description}>{data.description}</p>
      </Section>
    </>
  );
};

export default RequestView;
