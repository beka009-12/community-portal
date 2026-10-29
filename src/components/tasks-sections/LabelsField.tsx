"use client";

import { type ChangeEvent, type FC, type KeyboardEvent, useState } from "react";
import { addLabel, hasLabel } from "@/src/lib/tasks";
import { MAX_LABEL_LENGTH, MAX_LABELS } from "@/src/lib/validation/task";
import { labelStyle } from "./TaskLabels";
import scss from "./TaskForm.module.scss";
import tasks from "./Tasks.module.scss";

// The project's labels offered at a time, filtered by what's typed.
const OFFERED = 8;

interface ILabelsFieldProps {
  control: { id: string; name: string; "aria-invalid": boolean; "aria-describedby"?: string };
  defaultValue: readonly string[];
  // The project's labels (tasks/labels/), offered below the field.
  suggestions: readonly string[];
}

// Chips and a text field in one box: Enter, a comma or «Добавить» adds what's
// typed. The form gets them comma-joined in a hidden input, a half-typed one
// included. A label the project already has keeps its spelling (addLabel),
// so "Backend" and "backend" don't become two labels.
const LabelsField: FC<ILabelsFieldProps> = ({ control, defaultValue, suggestions }) => {
  const [labels, setLabels] = useState<string[]>([...defaultValue]);
  const [draft, setDraft] = useState("");
  const full = labels.length >= MAX_LABELS;
  const typed = draft.trim().toLocaleLowerCase();
  const offered = full
    ? []
    : suggestions
        .filter((label) => !hasLabel(labels, label) && label.toLocaleLowerCase().includes(typed))
        .slice(0, OFFERED);
  const addTo = (current: readonly string[], text: string): string[] => addLabel(current, text, suggestions);

  const add = (text: string) => {
    setLabels((current) => addTo(current, text));
    setDraft("");
  };

  // A comma ends a label, typed or pasted.
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const parts = event.target.value.split(",");
    const rest = parts.pop() ?? "";
    if (parts.length > 0) setLabels((current) => parts.reduce(addTo, current));
    setDraft(rest);
  };

  const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && draft.trim()) {
      // Adds the label instead of submitting the form.
      event.preventDefault();
      add(draft);
    } else if (event.key === "Backspace" && draft === "" && labels.length > 0) {
      setLabels((current) => current.slice(0, -1));
    }
  };

  return (
    <div className={scss.propValue}>
      <input type="hidden" name={control.name} value={addTo(labels, draft).join(",")} />
      <div className={scss.tokens}>
        {labels.length > 0 && (
          <ul className={`${tasks.labels} ${scss.tokenList}`} aria-label="Метки задачи">
            {labels.map((label) => (
              <li key={label}>
                <button
                  type="button"
                  className={`${tasks.label} ${scss.chip}`}
                  style={labelStyle(label)}
                  aria-label={`Убрать метку ${label}`}
                  onClick={() => setLabels((current) => current.filter((item) => item !== label))}
                >
                  {label}
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <input
          id={control.id}
          className={scss.tokenInput}
          aria-invalid={control["aria-invalid"]}
          aria-describedby={control["aria-describedby"]}
          value={draft}
          onChange={handleChange}
          onKeyDown={handleKey}
          maxLength={MAX_LABEL_LENGTH}
          disabled={full}
          placeholder={full ? `Не больше ${MAX_LABELS} меток` : "Новая метка"}
          autoComplete="off"
          spellCheck={false}
        />
        {draft.trim() && (
          <button type="button" className={scss.tokenAdd} onClick={() => add(draft)}>
            Добавить
          </button>
        )}
      </div>
      {offered.length > 0 && (
        <div className={scss.offered}>
          <span id={`${control.id}-offered`} className={scss.offeredTitle}>
            В проекте
          </span>
          <ul className={`${tasks.labels} ${scss.tokenList}`} aria-labelledby={`${control.id}-offered`}>
            {offered.map((label) => (
              <li key={label}>
                <button
                  type="button"
                  className={`${tasks.label} ${scss.chip}`}
                  style={labelStyle(label)}
                  aria-label={`Добавить метку ${label}`}
                  onClick={() => add(label)}
                >
                  + {label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default LabelsField;
