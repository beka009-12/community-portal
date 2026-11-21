"use client";

import { type FC, useState } from "react";
import { enumOptions, useChoices } from "@/src/api/choices";
import { useMeWorkCreate, useMeWorkPartialUpdate } from "@/src/api/generated/endpoints/me/me";
import { type WorkExperience, WorkExperienceWorkingFormat } from "@/src/api/generated/models";
import { WORK_FIELDS, parseWork, type WorkValues } from "@/src/lib/validation/resume";
import { findWorkPosition, WORK_POSITIONS } from "@/src/lib/work-positions";
import Field from "@/src/ui/form/Field";
import FormActions from "@/src/ui/form/FormActions";
import { useDialogForm } from "@/src/ui/form/use-dialog-form";
import scss from "@/src/ui/form/form.module.scss";
import Select from "@/src/ui/Select";

const OTHER = "other";

const POSITION_OPTIONS = [
  ...WORK_POSITIONS.map((name) => ({ value: name, label: name })),
  { value: OTHER, label: "Другое" },
];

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
  const preset = row ? findWorkPosition(row.position) : null;
  // A preset's name, OTHER for a typed one, "" before the first pick.
  const [choice, setChoice] = useState(row ? (preset ?? OTHER) : "");
  const custom = choice === OTHER;
  const position = control("position");

  return (
    <form ref={ref} className={scss.grid} onSubmit={handleSubmit} noValidate>
      <Field label="Должность" htmlFor={position.id} required error={errors.position}>
        {/* Named only so a pick marks the dialog as edited; the schema drops it. */}
        <Select
          id={position.id}
          name="position_choice"
          value={choice}
          onChange={setChoice}
          placeholder="Выберите должность"
          options={POSITION_OPTIONS}
          aria-invalid={custom ? undefined : position["aria-invalid"]}
          aria-describedby={custom ? undefined : position["aria-describedby"]}
        />
        {/* Keys keep React from reusing the hidden input: autoFocus works only on mount. */}
        {custom ? (
          // Shows up after the pick of «Другое»: typing is the next step.
          <input
            key="custom"
            name={position.name}
            aria-label="Своя должность"
            aria-invalid={position["aria-invalid"]}
            aria-describedby={position["aria-describedby"]}
            defaultValue={preset ? "" : row?.position}
            placeholder="Например, Tech Lead"
            autoFocus
          />
        ) : (
          <input key="preset" type="hidden" name={position.name} value={choice} />
        )}
      </Field>
      <Field label="Компания" htmlFor={id("company")} required error={errors.company}>
        <input {...control("company")} defaultValue={row?.company} />
      </Field>
      <Field label="Начало" htmlFor={id("start_date")} required error={errors.start_date}>
        <input {...control("start_date")} type="date" defaultValue={row?.start_date} />
      </Field>
      <Field label="Окончание" htmlFor={id("end_date")} error={errors.end_date} hint="Оставьте пустым, если работаете здесь сейчас">
        <input {...control("end_date")} type="date" defaultValue={row?.end_date ?? ""} />
      </Field>
      <Field label="Формат работы" htmlFor={id("working_format")} required error={errors.working_format} full>
        <Select
          {...control("working_format")}
          defaultValue={row?.working_format ?? ""}
          placeholder="Выберите формат"
          options={enumOptions(WorkExperienceWorkingFormat, choices.data?.working_formats)}
        />
      </Field>
      <Field label="Чем занимались и чего добились" htmlFor={id("achievements")} error={errors.achievements} full>
        <textarea {...control("achievements")} rows={5} defaultValue={row?.achievements} />
      </Field>
      <FormActions submitLabel={row ? "Сохранить" : "Добавить"} pending={pending} error={message} />
    </form>
  );
};

export default WorkForm;
