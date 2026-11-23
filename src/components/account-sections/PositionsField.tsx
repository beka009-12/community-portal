"use client";

import { type FC, useEffect, useRef, useState } from "react";
import { enumOptions, useChoices } from "@/src/api/choices";
import { MePositionsItem } from "@/src/api/generated/models";
import form from "@/src/ui/form/form.module.scss";
import { CheckIcon } from "@/src/ui/icons";
import scss from "./PositionsField.module.scss";

interface IPositionsFieldProps {
  // The saved list, the main direction first.
  defaultValue: readonly string[];
  error?: string;
}

// One row of toggles. The API keeps the order and calls the first one the
// main, so they go in the order they were picked, comma-joined in a hidden input.
const PositionsField: FC<IPositionsFieldProps> = ({ defaultValue, error }) => {
  const choices = useChoices();
  const [picked, setPicked] = useState<string[]>(() => [...defaultValue]);
  const hiddenRef = useRef<HTMLInputElement>(null);
  const saved = defaultValue.join(",");

  // A new default, e.g. after a save, replaces the edits.
  const [seenDefault, setSeenDefault] = useState(saved);
  if (saved !== seenDefault) {
    setSeenDefault(saved);
    setPicked([...defaultValue]);
  }

  // «Отменить» resets the form: native fields go back, this one too.
  useEffect(() => {
    const owner = hiddenRef.current?.form;
    if (!owner) return;
    const handleReset = () => setPicked(saved.split(",").filter(Boolean));
    owner.addEventListener("reset", handleReset);
    return () => owner.removeEventListener("reset", handleReset);
  }, [saved]);

  // The form tracks unsaved changes through onInput.
  const toggle = (value: string) => {
    setPicked(picked.includes(value) ? picked.filter((item) => item !== value) : [...picked, value]);
    hiddenRef.current?.dispatchEvent(new Event("input", { bubbles: true }));
  };

  return (
    <div className={`${form.field} ${form.full}`}>
      <input ref={hiddenRef} type="hidden" name="positions" value={picked.join(",")} />
      <span id="profile-positions" className={scss.label}>
        Направление<span className={form.required}> *</span>
      </span>
      <ul
        className={scss.list}
        role="group"
        aria-labelledby="profile-positions"
        aria-describedby={error ? "profile-positions-error" : "profile-positions-hint"}
      >
        {enumOptions(MePositionsItem, choices.data?.positions).map(({ value, label }, index) => {
          const pressed = picked.includes(value);
          return (
            <li key={value}>
              {/* The form focuses the first invalid control: here, the first toggle. */}
              <button
                type="button"
                className={scss.option}
                aria-pressed={pressed}
                aria-invalid={index === 0 && Boolean(error) ? true : undefined}
                onClick={() => toggle(value)}
              >
                {pressed && <CheckIcon />}
                {label}
                {picked[0] === value && picked.length > 1 && <span className={scss.main}>основное</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {error ? (
        <p id="profile-positions-error" className={form.error}>
          {error}
        </p>
      ) : (
        <p id="profile-positions-hint" className={form.hint}>
          Можно несколько. Основным станет первое выбранное: на витрине оно идёт первым.
        </p>
      )}
    </div>
  );
};

export default PositionsField;
