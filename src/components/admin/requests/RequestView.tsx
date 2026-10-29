"use client";

import type { FC } from "react";
import Link from "next/link";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { isNotFound } from "@/src/api/errors";
import { useClientRequestsRead } from "@/src/api/generated/endpoints/client-requests/client-requests";
import { ClientRequestDetailStatus } from "@/src/api/generated/models";
import PortalHeader from "@/src/components/portal/PortalHeader";
import { Columns } from "@/src/components/portal/Columns";
import Facts from "@/src/components/portal/Facts";
import { IdentityCard } from "@/src/components/portal/Hero";
import Tag from "@/src/components/portal/Tag";
import Section from "@/src/components/dashboard/Section";
import Missing from "@/src/components/membership/Missing";
import { formatDay } from "@/src/lib/resume-format";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import RequestDecision from "./RequestDecision";
import { REQUEST_STATUS_TONE } from "./RequestsAdmin";

// The contact form takes the budget in som, whole numbers.
const formatBudget = (budget: number | null | undefined): string =>
  budget === null || budget === undefined ? "Не указан" : `${budget.toLocaleString("ru-RU")} сом`;

interface IRequestViewProps {
  id: number;
}

const RequestView: FC<IRequestViewProps> = ({ id }) => {
  const request = useClientRequestsRead(id);
  const choices = useChoices();

  const back = { href: "/admin/requests", label: "Заявки" };
  if (request.isPending) return (<><PortalHeader area="admin" title="Заявка" back={back} /><FormSkeleton rows={4} /></>);
  if (request.isError) {
    return (
      <>
        <PortalHeader area="admin" title="Заявка" back={back} />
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
  const project = data.project?.id !== undefined ? data.project : null;

  const aside = (
    <Section title="Клиент">
      <Facts
        facts={[
          { label: "Имя", value: data.name },
          { label: "Компания", value: data.company },
          { label: "Email", value: <a href={`mailto:${data.email}`}>{data.email}</a> },
          { label: "Телефон", value: <a href={`tel:${data.phone.replace(/[^\d+]/g, "")}`}>{data.phone}</a> },
        ]}
      />
    </Section>
  );

  return (
    <>
      <PortalHeader
        area="admin"
        title={data.title}
        back={back}
        description={data.created_at ? `Заявка от ${formatDay(data.created_at)}` : undefined}
        action={<RequestDecision id={id} status={status} hasProject={project !== null} />}
      />
      <Columns aside={aside}>
        <IdentityCard
          shape="logo"
          image={null}
          fallback={data.company.charAt(0).toUpperCase() || "?"}
          tags={<Tag text={choiceLabel(choices.data?.client_request_statuses, status)} tone={REQUEST_STATUS_TONE[status]} />}
          title={data.company}
          body={data.description}
        />
        <Section
          title="Задача"
          description="Из заявки берутся название, описание и категория проекта. Принятые заявки попадают в счётчик компаний на сайте."
        >
          <Facts
            facts={[
              { label: "Тип проекта", value: data.project_type },
              { label: "Бюджет", value: formatBudget(data.budget) },
              ...(project ? [{ label: "Проект", value: <Link href={`/admin/projects/${project.id}`}>{project.name}</Link> }] : []),
            ]}
          />
        </Section>
      </Columns>
    </>
  );
};

export default RequestView;
