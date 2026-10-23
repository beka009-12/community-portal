"use client";

import type { FC } from "react";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useMeWorkCreate, useMeWorkPartialUpdate } from "@/src/api/generated/endpoints/me/me";
import { type WorkExperience, WorkExperienceWorkingFormat } from "@/src/api/generated/models";
import { WORK_FIELDS, parseWork, type WorkValues } from "@/src/lib/validation/resume";
import Field from "@/src/ui/form/Field";
import FormActions from "@/src/ui/form/FormActions";
import { useDialogForm } from "@/src/ui/form/use-dialog-form";
import scss from "@/src/ui/form/form.module.scss";

interface IWorkFormProps {
  row: WorkExperience | null;
  onDone: () => void;
}

const WorkForm: FC<IWorkFormProps> = ({ row, onDone }) => {
  const choices = useChoices();
  const create = useMeWorkCreate();
  const update = useMeWorkPartialUpdate();
  const { ref, handleSubmit, pending, errors, message, id, control } = useDialogForm({
    fields: WORK_FIELDS,
    parse: parseWork,
    save: (data: WorkValues) => (row ? update.mutateAsync({ id: String(row.id), data }) : create.mutateAsync({ data })),
    onDone,
  });

  return (
    <form ref={ref} className={scss.grid} onSubmit={handleSubmit} noValidate>
      <Field label="Должность" htmlFor={id("position")} required error={errors.position}>
        <input {...control("position")} defaultValue={row?.position} />
      </Field>
      <Field label="Компания" htmlFor={id("company")} required error={errors.company}>
        <input {...control("company")} defaultValue={row?.company} />
      </Field>
      <Field label="Начало" htmlFor={id("start_date")} required error={errors.start_date}>
        <input {...control("start_date")} type="date" defaultValue={row?.start_date} />
      </Field>
      <Field label="Окончание" htmlFor={id("end_date")} error={errors.end_date} hint="Пусто — работаю здесь сейчас">
        <input {...control("end_date")} type="date" defaultValue={row?.end_date ?? ""} />
      </Field>
      <Field label="Формат работы" htmlFor={id("working_format")} required error={errors.working_format} full>
        <span className={scss.select}>
          <select {...control("working_format")} defaultValue={row?.working_format ?? ""}>
            <option value="" disabled>
              Выберите формат
            </option>
            {Object.values(WorkExperienceWorkingFormat).map((value) => (
              <option key={value} value={value}>
                {choiceLabel(choices.data?.working_formats, value)}
              </option>
            ))}
          </select>
        </span>
      </Field>
      <Field label="Чем занимались и чего добились" htmlFor={id("achievements")} error={errors.achievements} full>
        <textarea {...control("achievements")} rows={5} defaultValue={row?.achievements} />
      </Field>
      <FormActions submitLabel={row ? "Сохранить" : "Добавить"} pending={pending} error={message} />
    </form>
  );
};

export default WorkForm;
