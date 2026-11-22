"use client";

import { type FC, useRef, useState } from "react";
import { getMeReadQueryKey } from "@/src/api/generated/endpoints/me/me";
import { getTeamsListQueryKey, getTeamsReadQueryKey } from "@/src/api/generated/endpoints/teams/teams";
import type { TeamDetail } from "@/src/api/generated/models";
import { createTeam, removeTeamImage, updateTeam } from "@/src/api/teams";
import { mediaUrl } from "@/src/lib/media";
import { parseTeam, TEAM_FIELDS, type TeamValues } from "@/src/lib/validation/team";
import Field from "@/src/ui/form/Field";
import FormActions from "@/src/ui/form/FormActions";
import ImageField from "@/src/ui/form/ImageField";
import { useDialogForm } from "@/src/ui/form/use-dialog-form";
import form from "@/src/ui/form/form.module.scss";

interface ITeamFormProps {
  // No team: a new one.
  team?: TeamDetail & { id: number };
  onDone: (id: number | undefined) => void;
  // On a page rather than in a dialog: what to say after a save, cleared by
  // the next edit.
  done?: string;
  onEdit?: () => void;
}

const TeamForm: FC<ITeamFormProps> = ({ team, onDone, done, onEdit }) => {
  const savedId = useRef<number | undefined>(undefined);
  // «Удалить» only marks the logo; it goes with the save, a new file wins.
  const [removeImage, setRemoveImage] = useState(false);
  const { ref, handleSubmit, pending, errors, message, id, control } = useDialogForm({
    fields: TEAM_FIELDS,
    parse: parseTeam,
    save: async (values: TeamValues) => {
      const saved = team ? await updateTeam(team.id, values) : await createTeam(values);
      if (team && removeImage && !values.image) await removeTeamImage(team.id);
      savedId.current = saved.id;
    },
    onDone: () => onDone(savedId.current),
    // GET me/ lists the admin's own teams with their logos.
    invalidate: team
      ? [getTeamsReadQueryKey(String(team.id)), getTeamsListQueryKey(), getMeReadQueryKey()]
      : [getTeamsListQueryKey()],
  });
  const image = mediaUrl(team?.image);

  return (
    <form ref={ref} className={form.grid} onSubmit={handleSubmit} onInput={onEdit} noValidate>
      {/* First, as on the team's page: the logo is what the card is known by. */}
      <ImageField
        control={control("image")}
        label="Логотип"
        error={errors.image}
        current={image}
        fallback={(team?.name ?? "К").charAt(0).toUpperCase()}
        noun="логотип"
        removed={removeImage}
        onRemovedChange={(next) => {
          setRemoveImage(next);
          onEdit?.();
        }}
      />
      <Field label="Название" htmlFor={id("name")} required error={errors.name} full>
        <input {...control("name")} defaultValue={team?.name} autoFocus={!team} />
      </Field>
      <Field label="Описание" htmlFor={id("description")} error={errors.description} hint="Чем занимается команда" full>
        <textarea {...control("description")} rows={5} defaultValue={team?.description} />
      </Field>
      <FormActions submitLabel={team ? "Сохранить" : "Создать команду"} pending={pending} error={message} done={done} />
    </form>
  );
};

export default TeamForm;
