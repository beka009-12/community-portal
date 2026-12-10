"use client";

import type { FC } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toFormFailure } from "@/src/api/errors";
import { getUsersReadQueryKey } from "@/src/api/generated/endpoints/users/users";
import type { UserDetail } from "@/src/api/generated/models";
import { patchUser } from "@/src/api/users";
import Section from "@/src/components/dashboard/Section";
import SettingRow from "@/src/components/dashboard/SettingRow";
import { type ShowcaseState, showcaseState } from "@/src/lib/showcase";
import form from "@/src/ui/form/form.module.scss";
import Switch from "@/src/ui/switch";
import { useRefreshUser } from "./use-refresh-user";

const TITLE = "Показывать на витрине";

const DESCRIPTIONS: Record<ShowcaseState, string> = {
  live: "Клиенты видят карточку на сайте, тимлиды находят её в поиске.",
  incomplete: "Карточка появится, когда в профиле будут имя, «о себе» или навыки.",
  hidden: "Клиенты не видят карточку. Включите, если администратор работает в проектах.",
};

interface IUserShowcaseProps {
  user: UserDetail & { id: number };
}

// Admins only, one's own account included: the API refuses the flag for a
// member, whose card follows the profile alone.
const UserShowcase: FC<IUserShowcaseProps> = ({ user }) => {
  const queryClient = useQueryClient();
  const refresh = useRefreshUser(user.id);
  const save = useMutation({
    mutationFn: async (shown: boolean) => {
      queryClient.setQueryData(getUsersReadQueryKey(user.id), await patchUser(user.id, { show_on_showcase: shown }));
      await refresh();
    },
  });
  // The switch answers the click at once; a failed save puts it back.
  const shown = save.isPending ? save.variables : user.show_on_showcase === true;
  const failure = save.isError ? toFormFailure(save.error, ["show_on_showcase"]) : null;

  return (
    <Section title="Витрина">
      <SettingRow title={TITLE} description={DESCRIPTIONS[showcaseState({ ...user, show_on_showcase: shown })]}>
        <Switch
          label={TITLE}
          checked={shown}
          busy={save.isPending}
          onChange={(next) => {
            if (!save.isPending) save.mutate(next);
          }}
        />
      </SettingRow>
      {failure && (
        <p role="alert" className={form.alert}>
          {failure.fieldErrors.show_on_showcase ?? failure.message ?? "Не удалось сохранить. Попробуйте ещё раз."}
        </p>
      )}
    </Section>
  );
};

export default UserShowcase;
