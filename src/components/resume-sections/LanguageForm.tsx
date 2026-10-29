"use client";

import { type FC, useState } from "react";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useMeLanguagesCreate, useMeLanguagesPartialUpdate, useMeRead } from "@/src/api/generated/endpoints/me/me";
import { type Language, LanguageLevel } from "@/src/api/generated/models";
import { findLanguage, LANGUAGE_PRESETS, sameLanguage } from "@/src/lib/languages";
import { LANGUAGE_FIELDS, parseLanguage, type LanguageValues } from "@/src/lib/validation/resume";
import Field from "@/src/ui/form/Field";
import FormActions from "@/src/ui/form/FormActions";
import { useDialogForm } from "@/src/ui/form/use-dialog-form";
import form from "@/src/ui/form/form.module.scss";
import { PlusIcon } from "@/src/ui/icons";
import Select from "@/src/ui/Select";
import LanguageFlag from "./LanguageFlag";
import scss from "./LanguageForm.module.scss";

const OTHER = "other";

interface ILanguageFormProps {
  row: Language | null;
  onDone: () => void;
}

const LanguageForm: FC<ILanguageFormProps> = ({ row, onDone }) => {
  const choices = useChoices();
  const me = useMeRead();
  const create = useMeLanguagesCreate();
  const update = useMeLanguagesPartialUpdate();
  const { ref, handleSubmit, pending, errors, message, id, control } = useDialogForm({
    fields: LANGUAGE_FIELDS,
    parse: parseLanguage,
    save: (data: LanguageValues) =>
      row ? update.mutateAsync({ id: String(row.id), data }) : create.mutateAsync({ data }),
    onDone,
  });
  const preset = row ? findLanguage(row.name) : null;
  // A preset's name, OTHER for a typed one, null before the first pick.
  const [choice, setChoice] = useState<string | null>(row ? (preset?.name ?? OTHER) : null);
  // Languages already in the résumé aren't offered again.
  const others = (me.data?.languages ?? []).filter((language) => language.id !== row?.id);
  const presets = LANGUAGE_PRESETS.filter((item) => !others.some((language) => sameLanguage(language.name, item.name)));
  const name = control("name");

  return (
    <form ref={ref} className={form.grid} onSubmit={handleSubmit} noValidate>
      <div className={`${scss.picker} ${form.full}`}>
        <span id={`${name.id}-label`} className={scss.label}>
          Язык
          <span className={form.required}> *</span>
        </span>
        {/* Focusable, so a missing pick sends the cursor here. */}
        <div
          role="radiogroup"
          aria-labelledby={`${name.id}-label`}
          aria-invalid={choice === OTHER ? undefined : name["aria-invalid"]}
          aria-describedby={choice === OTHER ? undefined : name["aria-describedby"]}
          tabIndex={-1}
          className={scss.tiles}
        >
          {presets.map((item) => (
            <label key={item.name} className={scss.tile}>
              <input
                type="radio"
                name="language"
                value={item.name}
                checked={choice === item.name}
                onChange={() => setChoice(item.name)}
              />
              <span>
                <LanguageFlag name={item.name} />
                {item.name}
              </span>
            </label>
          ))}
          <label className={scss.tile}>
            <input type="radio" name="language" value={OTHER} checked={choice === OTHER} onChange={() => setChoice(OTHER)} />
            <span className={scss.other}>
              <PlusIcon />
              Другой
            </span>
          </label>
        </div>
        {choice !== OTHER && (
          <>
            <input type="hidden" name="name" value={choice ?? ""} />
            {errors.name && (
              <p id={`${name.id}-error`} className={form.error}>
                {errors.name}
              </p>
            )}
          </>
        )}
      </div>
      {choice === OTHER && (
        <Field label="Название языка" htmlFor={name.id} required error={errors.name} full>
          {/* Shows up after the pick of «Другой»: typing is the next step. */}
          <input {...name} defaultValue={preset ? "" : row?.name} placeholder="Например, итальянский" autoFocus />
        </Field>
      )}
      <Field label="Уровень" htmlFor={id("level")} required error={errors.level} full>
        <Select
          {...control("level")}
          defaultValue={row?.level ?? ""}
          placeholder="Выберите уровень"
          options={Object.values(LanguageLevel).map((value) => ({
            value,
            label: `${value === "Native" ? "" : `${value} · `}${choiceLabel(choices.data?.language_levels, value)}`,
          }))}
        />
      </Field>
      <FormActions submitLabel={row ? "Сохранить" : "Добавить"} pending={pending} error={message} />
    </form>
  );
};

export default LanguageForm;
