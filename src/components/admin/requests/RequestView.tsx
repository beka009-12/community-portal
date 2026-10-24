"use client";

import type { FC } from "react";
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
import form from "@/src/ui/form/form.module.scss";
import RequestProject from "./RequestProject";
import RequestStatus from "./RequestStatus";

// The contact form takes the budget in som, whole numbers.
const formatBudget = (budget: number | null | undefined): string =>
  budget === null || budget === undefined ? "Не указан" : `${budget.toLocaleString("ru-RU")} сом`;

interface IRequestViewProps {
  id: number;
}

const RequestView: FC<IRequestViewProps> = ({ id }) => {
  const request = useClientRequestsRead(id);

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

  return (
    <>
      {back}
      <PageHeader title={data.title} description={data.created_at ? `Заявка от ${formatDay(data.created_at)}` : undefined} />
      <Section title="Статус" description="Принятые заявки попадают в счётчик компаний на сайте.">
        <RequestStatus id={id} status={data.status ?? ClientRequestDetailStatus.New} />
      </Section>
      <Section title="Проект" description="Название, описание и категория берутся из заявки, заявка станет принятой.">
        <RequestProject id={id} status={data.status ?? ClientRequestDetailStatus.New} project={data.project} />
      </Section>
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
      <Section title="Задача">
        <div className={form.stack}>
          <dl className={facts.facts}>
            <div>
              <dt>Тип проекта</dt>
              <dd>{data.project_type}</dd>
            </div>
            <div>
              <dt>Бюджет</dt>
              <dd>{formatBudget(data.budget)}</dd>
            </div>
          </dl>
          <p className={facts.description}>{data.description}</p>
        </div>
      </Section>
    </>
  );
};

export default RequestView;
