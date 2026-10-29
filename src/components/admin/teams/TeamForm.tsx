"use client";

import { type FC, useRef } from "react";
import Image from "next/image";
import { getTeamsListQueryKey, getTeamsReadQueryKey } from "@/src/api/generated/endpoints/teams/teams";
import type { TeamDetail } from "@/src/api/generated/models";
import { createTeam, updateTeam } from "@/src/api/teams";
import items from "@/src/components/resume-sections/ResumeItems.module.scss";
import { mediaUrl } from "@/src/lib/media";
import { IMAGE_ACCEPT } from "@/src/lib/validation/form";
import { parseTeam, TEAM_FIELDS, type TeamValues } from "@/src/lib/validation/team";
import Field from "@/src/ui/form/Field";
import FormActions from "@/src/ui/form/FormActions";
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
  const { ref, handleSubmit, pending, errors, message, id, control } = useDialogForm({
    fields: TEAM_FIELDS,
    parse: parseTeam,
    save: async (values: TeamValues) => {
      const saved = team ? await updateTeam(team.id, values) : await createTeam(values);
      savedId.current = saved.id;
    },
    onDone: () => onDone(savedId.current),
    invalidate: team ? [getTeamsReadQueryKey(String(team.id)), getTeamsListQueryKey()] : [getTeamsListQueryKey()],
  });
  const image = mediaUrl(team?.image);

  return (
    <form ref={ref} className={form.grid} onSubmit={handleSubmit} onInput={onEdit} noValidate>
      <Field label="Название" htmlFor={id("name")} required error={errors.name} full>
        <input {...control("name")} defaultValue={team?.name} autoFocus={!team} />
      </Field>
      <Field label="Описание" htmlFor={id("description")} error={errors.description} hint="Чем занимается команда" full>
        <textarea {...control("description")} rows={5} defaultValue={team?.description} />
      </Field>
      <Field
        label="Логотип"
        htmlFor={id("image")}
        error={errors.image}
        hint={image ? "JPG, PNG или WebP, до 5 МБ. Без нового файла останется прежний." : "JPG, PNG или WebP, до 5 МБ"}
        full
      >
        <div className={items.fileField}>
          {image && (
            <a href={image} target="_blank" rel="noreferrer" className={items.currentImage} aria-label="Открыть текущий логотип">
              <Image src={image} alt="" width={64} height={48} unoptimized />
            </a>
          )}
          <input {...control("image")} type="file" accept={IMAGE_ACCEPT} />
        </div>
      </Field>
      <FormActions submitLabel={team ? "Сохранить" : "Создать команду"} pending={pending} error={message} done={done} />
    </form>
  );
};

export default TeamForm;
