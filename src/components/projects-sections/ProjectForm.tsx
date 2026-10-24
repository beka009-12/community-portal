"use client";

import { type FC, useRef } from "react";
import Image from "next/image";
import { useQueryClient } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { getMeReadQueryKey } from "@/src/api/generated/endpoints/me/me";
import {
  getProjectsListQueryKey,
  getProjectsReadQueryKey,
  useProjectsPartialUpdate,
} from "@/src/api/generated/endpoints/projects/projects";
import { getTeamsReadQueryKey } from "@/src/api/generated/endpoints/teams/teams";
import { type ProjectDetail, ProjectDetailStatus } from "@/src/api/generated/models";
import { createProject, uploadProjectImage } from "@/src/api/projects";
import { useAllTeams } from "@/src/api/teams";
import items from "@/src/components/resume-sections/ResumeItems.module.scss";
import { mediaUrl } from "@/src/lib/media";
import { IMAGE_ACCEPT, type ParseResult } from "@/src/lib/validation/form";
import {
  ADMIN_PROJECT_FIELDS,
  parseAdminProject,
  parseProject,
  PROJECT_FIELDS,
  type ProjectValues,
} from "@/src/lib/validation/project";
import Field from "@/src/ui/form/Field";
import FormActions from "@/src/ui/form/FormActions";
import { useDialogForm } from "@/src/ui/form/use-dialog-form";
import scss from "@/src/ui/form/form.module.scss";

interface IProjectFormProps {
  // No project: a new one (admin only).
  project?: ProjectDetail & { id: number };
  // The admin also picks the team; a lead can't move the project out of it.
  withTeam?: boolean;
  onDone: (id: number | undefined) => void;
}

interface ITeamSelectProps {
  control: { id: string; name: string; "aria-invalid": boolean; "aria-describedby"?: string };
  current: number | undefined;
}

const TeamSelect: FC<ITeamSelectProps> = ({ control, current }) => {
  const teams = useAllTeams();
  // Until the teams are in, the current one goes as it was: a save in
  // between must not drop the project out of its team.
  if (!teams.data) {
    return (
      <>
        <input type="hidden" name={control.name} value={current ?? ""} />
        {teams.isError ? (
          <p role="alert" className={scss.alert}>
            Не удалось загрузить команды.
            <button type="button" className={scss.retry} onClick={() => void teams.refetch()}>
              Повторить
            </button>
          </p>
        ) : (
          <input id={control.id} value="Загружаем команды…" disabled readOnly />
        )}
      </>
    );
  }
  return (
    <span className={scss.select}>
      <select {...control} defaultValue={current ?? ""}>
        <option value="">Без команды</option>
        {teams.data.map((team) => (
          <option key={team.id} value={team.id}>
            {team.name}
          </option>
        ))}
      </select>
    </span>
  );
};

const ProjectForm: FC<IProjectFormProps> = ({ project, withTeam = false, onDone }) => {
  const choices = useChoices();
  const queryClient = useQueryClient();
  const update = useProjectsPartialUpdate();
  const savedId = useRef<number | undefined>(undefined);
  const parse = (formData: FormData): ParseResult<ProjectValues> =>
    withTeam ? parseAdminProject(formData) : parseProject(formData);

  const { ref, handleSubmit, pending, errors, message, id, control } = useDialogForm({
    fields: withTeam ? ADMIN_PROJECT_FIELDS : PROJECT_FIELDS,
    parse,
    save: async ({ image, ...data }: ProjectValues) => {
      if (!project) {
        savedId.current = (await createProject({ ...data, image })).id;
      } else {
        // Text first (JSON can send null to clear a link), then the cover.
        await update.mutateAsync({ id: project.id, data });
        if (image) await uploadProjectImage(project.id, image);
        savedId.current = project.id;
      }
      // Team pages list their projects: the old team's and the new one's.
      const teamIds = [project?.team?.id, data.team_id].filter((teamId): teamId is number => typeof teamId === "number");
      await Promise.all(teamIds.map((teamId) => queryClient.invalidateQueries({ queryKey: getTeamsReadQueryKey(String(teamId)) })));
    },
    onDone: () => onDone(savedId.current),
    // GET me/ lists my projects with their name, status and cover.
    invalidate: [
      ...(project ? [getProjectsReadQueryKey(project.id)] : []),
      getProjectsListQueryKey(),
      getMeReadQueryKey(),
    ],
  });
  const cover = mediaUrl(project?.image);

  return (
    <form ref={ref} className={scss.grid} onSubmit={handleSubmit} noValidate>
      <Field label="Название" htmlFor={id("name")} required error={errors.name} full>
        <input {...control("name")} defaultValue={project?.name} autoFocus={!project} />
      </Field>
      <Field label="Статус" htmlFor={id("status")} required error={errors.status}>
        <span className={scss.select}>
          <select {...control("status")} defaultValue={project?.status ?? ""}>
            {!project?.status && (
              <option value="" disabled>
                Выберите статус
              </option>
            )}
            {Object.values(ProjectDetailStatus).map((value) => (
              <option key={value} value={value}>
                {choiceLabel(choices.data?.project_statuses, value)}
              </option>
            ))}
          </select>
        </span>
      </Field>
      <Field label="Категория" htmlFor={id("category")} required error={errors.category} hint="Например, Web, Mobile, LMS">
        <input {...control("category")} defaultValue={project?.category} />
      </Field>
      {withTeam && (
        <Field label="Команда" htmlFor={id("team_id")} error={errors.team_id} full>
          <TeamSelect control={control("team_id")} current={project?.team?.id} />
        </Field>
      )}
      <Field label="Описание" htmlFor={id("description")} required error={errors.description} full>
        <textarea {...control("description")} rows={6} defaultValue={project?.description} />
      </Field>
      <Field label="Демо" htmlFor={id("demo_url")} error={errors.demo_url}>
        <input {...control("demo_url")} type="url" placeholder="https://…" spellCheck={false} defaultValue={project?.demo_url ?? ""} />
      </Field>
      <Field label="GitHub" htmlFor={id("github_url")} error={errors.github_url}>
        <input
          {...control("github_url")}
          type="url"
          placeholder="https://github.com/…"
          spellCheck={false}
          defaultValue={project?.github_url ?? ""}
        />
      </Field>
      <Field
        label="Обложка"
        htmlFor={id("image")}
        error={errors.image}
        hint={cover ? "JPG, PNG или WebP, до 5 МБ. Пусто — оставить прежнюю." : "JPG, PNG или WebP, до 5 МБ"}
        full
      >
        <div className={items.fileField}>
          {cover && (
            <a href={cover} target="_blank" rel="noreferrer" className={items.currentImage} aria-label="Открыть текущую обложку">
              <Image src={cover} alt="" width={64} height={48} unoptimized />
            </a>
          )}
          <input {...control("image")} type="file" accept={IMAGE_ACCEPT} />
        </div>
      </Field>
      <FormActions submitLabel={project ? "Сохранить" : "Создать проект"} pending={pending} error={message} />
    </form>
  );
};

export default ProjectForm;
