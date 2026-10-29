"use client";

import type { FC } from "react";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useMeLanguagesDelete } from "@/src/api/generated/endpoints/me/me";
import type { Language } from "@/src/api/generated/models";
import LanguageFlag from "./LanguageFlag";
import LanguageForm from "./LanguageForm";
import { Chips } from "./ResumeItems";
import ResumeSection from "./ResumeSection";

const LanguageSection: FC = () => {
  const choices = useChoices();
  const remove = useMeLanguagesDelete();

  return (
    <ResumeSection<Language>
      title="Языки"
      description="Уровень по шкале A1–C2."
      dialogTitles={{ create: "Новый язык", edit: "Язык" }}
      rows={(me) => [...(me.languages ?? [])]}
      renderItems={(rows, { edit, add }) => (
        <Chips
          chips={rows.map((row) => ({
            key: row.id ?? row.name,
            icon: <LanguageFlag name={row.name} />,
            label: row.name,
            // "Native" has no CEFR code: the label says it all.
            code: row.level && row.level !== "Native" ? row.level : undefined,
            detail: choiceLabel(choices.data?.language_levels, row.level),
            onEdit: () => edit(row),
          }))}
          addLabel="Добавить язык"
          onAdd={add}
        />
      )}
      renderForm={(row, onDone) => <LanguageForm row={row} onDone={onDone} />}
      remove={(id) => remove.mutateAsync({ id })}
    />
  );
};

export default LanguageSection;
