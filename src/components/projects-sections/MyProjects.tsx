"use client";

import type { FC } from "react";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useMeRead } from "@/src/api/generated/endpoints/me/me";
import LinkList from "@/src/components/membership/LinkList";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";

// The projects come with GET me/, the user's role in each included.
const MyProjects: FC = () => {
  const me = useMeRead();
  const choices = useChoices();
  if (me.isPending) return <FormSkeleton rows={3} />;
  if (me.isError) return <LoadError onRetry={() => void me.refetch()} />;

  return (
    <LinkList
      items={(me.data.projects ?? []).map((project) => ({
        key: project.id,
        href: `/account/projects/${project.id}`,
        title: project.name,
        image: project.image,
        meta: [choiceLabel(choices.data?.project_statuses, project.status)],
        tag: choiceLabel(choices.data?.member_roles, project.role),
      }))}
      empty="Вас пока не добавили ни в один проект. В проекты добавляют тимлиды и администратор."
    />
  );
};

export default MyProjects;
