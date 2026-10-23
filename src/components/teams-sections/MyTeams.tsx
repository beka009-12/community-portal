"use client";

import type { FC } from "react";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useMeRead } from "@/src/api/generated/endpoints/me/me";
import LinkList from "@/src/components/membership/LinkList";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";

// The teams come with GET me/, the user's role in each included.
const MyTeams: FC = () => {
  const me = useMeRead();
  const choices = useChoices();
  if (me.isPending) return <FormSkeleton rows={3} />;
  if (me.isError) return <LoadError onRetry={() => void me.refetch()} />;

  return (
    <LinkList
      items={(me.data.teams ?? []).map((team) => ({
        key: team.id,
        href: `/account/teams/${team.id}`,
        title: team.name,
        image: team.image,
        meta: [],
        tag: choiceLabel(choices.data?.member_roles, team.role),
      }))}
      empty="Вас пока не добавили ни в одну команду. Команды собирает администратор."
    />
  );
};

export default MyTeams;
