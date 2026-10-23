"use client";

import { type FC, useState } from "react";
import { useMeEducationCreate, useMeEducationPartialUpdate } from "@/src/api/generated/endpoints/me/me";
import type { Education } from "@/src/api/generated/models";
import { EDUCATION_FIELDS, YEAR_RANGE, parseEducation, type EducationValues } from "@/src/lib/validation/resume";
import Field from "@/src/ui/form/Field";
import FormActions from "@/src/ui/form/FormActions";
import { useDialogForm } from "@/src/ui/form/use-dialog-form";
import scss from "@/src/ui/form/form.module.scss";

interface IEducationFormProps {
  row: Education | null;
  onDone: () => void;
}

const EducationForm: FC<IEducationFormProps> = ({ row, onDone }) => {
  const create = useMeEducationCreate();
  const update = useMeEducationPartialUpdate();
  // A disabled input isn't submitted, so "studying now" sends no end year.
  const [studying, setStudying] = useState(row?.studying_now ?? false);
  const { ref, handleSubmit, pending, errors, message, id, control } = useDialogForm({
    fields: EDUCATION_FIELDS,
    parse: parseEducation,
    save: (data: EducationValues) =>
      row ? update.mutateAsync({ id: String(row.id), data }) : create.mutateAsync({ data }),
    onDone,
  });

  return (
    <form ref={ref} className={scss.grid} onSubmit={handleSubmit} noValidate>
      <Field label="Учебное заведение" htmlFor={id("institution")} required error={errors.institution} full>
        <input {...control("institution")} defaultValue={row?.institution} />
      </Field>
      <Field label="Специальность" htmlFor={id("specialization")} required error={errors.specialization} full>
        <input {...control("specialization")} defaultValue={row?.specialization} />
      </Field>
      <Field label="Год начала" htmlFor={id("start_year")} required error={errors.start_year}>
        <input
          {...control("start_year")}
          type="number"
          inputMode="numeric"
          min={YEAR_RANGE.min}
          max={YEAR_RANGE.max}
          defaultValue={row?.start_year}
        />
      </Field>
      <Field label="Год окончания" htmlFor={id("end_year")} error={errors.end_year}>
        <input
          {...control("end_year")}
          type="number"
          inputMode="numeric"
          min={YEAR_RANGE.min}
          max={YEAR_RANGE.max}
          disabled={studying}
          defaultValue={row?.end_year ?? ""}
        />
      </Field>
      <label className={`${scss.check} ${scss.full}`}>
        <input type="checkbox" name="studying_now" checked={studying} onChange={(event) => setStudying(event.target.checked)} />
        Учусь сейчас
      </label>
      <Field label="Описание" htmlFor={id("description")} error={errors.description} hint="Чему учились, проекты, награды" full>
        <textarea {...control("description")} rows={4} defaultValue={row?.description} />
      </Field>
      <FormActions submitLabel={row ? "Сохранить" : "Добавить"} pending={pending} error={message} />
    </form>
  );
};

export default EducationForm;
