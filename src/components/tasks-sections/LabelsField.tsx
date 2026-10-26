"use client";

import { type ChangeEvent, type FC, type KeyboardEvent, useState } from "react";
import { addLabel, hasLabel } from "@/src/lib/tasks";
import { MAX_LABEL_LENGTH, MAX_LABELS } from "@/src/lib/validation/task";
import form from "@/src/ui/form/form.module.scss";
import { labelStyle } from "./TaskLabels";
import scss from "./Tasks.module.scss";

interface ILabelsFieldProps {
  control: { id: string; name: string; "aria-invalid": boolean; "aria-describedby"?: string };
  defaultValue: readonly string[];
  // The project's labels (tasks/labels/), offered as you type.
  suggestions: readonly string[];
}

// Chips plus a text field: Enter or a comma adds what's typed. The form gets
// them comma-joined in a hidden input, a half-typed one included. A label the
// project already has keeps its spelling (addLabel), so "Backend" and
// "backend" don't become two labels.
const LabelsField: FC<ILabelsFieldProps> = ({ control, defaultValue, suggestions }) => {
  const [labels, setLabels] = useState<string[]>([...defaultValue]);
  const [draft, setDraft] = useState("");
  const listId = `${control.id}-suggestions`;
  const full = labels.length >= MAX_LABELS;
  const addTo = (current: readonly string[], text: string): string[] => addLabel(current, text, suggestions);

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
      setLabels((current) => addTo(current, draft));
      setDraft("");
    } else if (event.key === "Backspace" && draft === "" && labels.length > 0) {
      setLabels((current) => current.slice(0, -1));
    }
  };

  return (
    <div className={form.stack}>
      <input type="hidden" name={control.name} value={addTo(labels, draft).join(",")} />
      {labels.length > 0 && (
        <ul className={scss.labels} aria-label="Метки задачи">
          {labels.map((label) => (
            <li key={label}>
              <button
                type="button"
                className={scss.label}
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
        aria-invalid={control["aria-invalid"]}
        aria-describedby={control["aria-describedby"]}
        value={draft}
        onChange={handleChange}
        onKeyDown={handleKey}
        list={listId}
        maxLength={MAX_LABEL_LENGTH}
        disabled={full}
        placeholder={full ? `Не больше ${MAX_LABELS} меток` : "backend, auth…"}
        autoComplete="off"
        spellCheck={false}
      />
      <datalist id={listId}>
        {suggestions
          .filter((label) => !hasLabel(labels, label))
          .map((label) => (
            <option key={label} value={label} />
          ))}
      </datalist>
    </div>
  );
};

export default LabelsField;
