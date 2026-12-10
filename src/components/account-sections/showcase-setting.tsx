"use client";

import type { FC } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toFormFailure } from "@/src/api/errors";
import { getMeReadQueryKey, useMeRead } from "@/src/api/generated/endpoints/me/me";
import type { Me } from "@/src/api/generated/models";
import { patchUser } from "@/src/api/users";
import { useRefreshUser } from "@/src/components/admin/users/use-refresh-user";
import SettingRow from "@/src/components/dashboard/SettingRow";
import { type ShowcaseState, showcaseState } from "@/src/lib/showcase";
import Switch from "@/src/ui/switch";

const TITLE = "Показ на витрине";

const DESCRIPTIONS: Record<ShowcaseState, string> = {
  live: "Клиенты видят вашу карточку.",
  incomplete: "Карточка появится, когда вы заполните имя, «о себе» или навыки.",
  hidden: "Карточка скрыта от клиентов.",
};

interface ISettingProps {
  me: Me & { id: number };
}

const Setting: FC<ISettingProps> = ({ me }) => {
  const queryClient = useQueryClient();
  const refresh = useRefreshUser(me.id);
  const save = useMutation({
    // The flag is read-only in me/: an admin writes it through users/{own id}/.
    mutationFn: async (next: boolean) => {
      const { show_on_showcase } = await patchUser(me.id, { show_on_showcase: next });
      queryClient.setQueryData<Me>(getMeReadQueryKey(), (current) => current && { ...current, show_on_showcase });
      await refresh();
    },
  });
  // The switch answers the click at once; a failed save puts it back.
  const shown = save.isPending ? save.variables : me.show_on_showcase === true;
  const failure = save.isError ? toFormFailure(save.error, ["show_on_showcase"]) : null;

  return (
    <SettingRow
      inline
      title={TITLE}
      description={DESCRIPTIONS[showcaseState({ ...me, show_on_showcase: shown })]}
      error={
        failure
          ? (failure.fieldErrors.show_on_showcase ?? failure.message ?? "Не удалось сохранить. Попробуйте ещё раз.")
          : undefined
      }
    >
      <Switch
        label={TITLE}
        checked={shown}
        busy={save.isPending}
        onChange={(next) => {
          if (!save.isPending) save.mutate(next);
        }}
      />
    </SettingRow>
  );
};

// Admins only: the API refuses the flag for a member, whose card follows the
// profile alone. Loading and errors are the profile card's to show.
const ShowcaseSetting: FC = () => {
  const { data: me } = useMeRead();
  if (me?.role !== "Admin" || me.id === undefined) return null;
  return <Setting me={{ ...me, id: me.id }} />;
};

export default ShowcaseSetting;
