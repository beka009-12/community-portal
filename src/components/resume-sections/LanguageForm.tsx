"use client";

import type { FC } from "react";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useMeLanguagesCreate, useMeLanguagesPartialUpdate } from "@/src/api/generated/endpoints/me/me";
import { type Language, LanguageLevel } from "@/src/api/generated/models";
import { LANGUAGE_FIELDS, parseLanguage, type LanguageValues } from "@/src/lib/validation/resume";
import Field from "@/src/ui/form/Field";
import FormActions from "@/src/ui/form/FormActions";
import { useDialogForm } from "@/src/ui/form/use-dialog-form";
import scss from "@/src/ui/form/form.module.scss";

interface ILanguageFormProps {
  row: Language | null;
  onDone: () => void;
}

const LanguageForm: FC<ILanguageFormProps> = ({ row, onDone }) => {
  const choices = useChoices();
  const create = useMeLanguagesCreate();
  const update = useMeLanguagesPartialUpdate();
  const { ref, handleSubmit, pending, errors, message, id, control } = useDialogForm({
    fields: LANGUAGE_FIELDS,
    parse: parseLanguage,
    save: (data: LanguageValues) =>
      row ? update.mutateAsync({ id: String(row.id), data }) : create.mutateAsync({ data }),
    onDone,
  });

  return (
    <form ref={ref} className={scss.grid} onSubmit={handleSubmit} noValidate>
      <Field label="Язык" htmlFor={id("name")} required error={errors.name}>
        <input {...control("name")} placeholder="Английский" defaultValue={row?.name} />
      </Field>
      <Field label="Уровень" htmlFor={id("level")} required error={errors.level}>
        <span className={scss.select}>
          <select {...control("level")} defaultValue={row?.level ?? ""}>
            <option value="" disabled>
              Выберите уровень
            </option>
            {Object.values(LanguageLevel).map((value) => (
              <option key={value} value={value}>
                {value === "Native" ? "" : `${value} · `}
                {choiceLabel(choices.data?.language_levels, value)}
              </option>
            ))}
          </select>
        </span>
      </Field>
      <FormActions submitLabel={row ? "Сохранить" : "Добавить"} pending={pending} error={message} />
    </form>
  );
};

export default LanguageForm;
