"use client";

import { type ChangeEvent, type FC, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { addSkill, hasSkill, joinSkills, MAX_SKILL_LENGTH, parseSkills, SKILL_PRESETS } from "@/src/lib/skills";
import form from "@/src/ui/form/form.module.scss";
import { CloseIcon } from "@/src/ui/icons";
import scss from "./SkillsField.module.scss";

interface ISkillsFieldProps {
  id: string;
  name: string;
  defaultValue: string;
  // The card's heading names the field.
  labelledBy: string;
  error?: string;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
}

// Chips and a text field in one box, the popular skills below it. The form
// gets them comma-joined in a hidden input, a half-typed one included.
// About two or three rows of the popular skills before «Показать все».
const PRESETS_SHOWN = 12;

const SkillsField: FC<ISkillsFieldProps> = ({
  id,
  name,
  defaultValue,
  labelledBy,
  error,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
}) => {
  const [skills, setSkills] = useState(() => parseSkills(defaultValue));
  const [draft, setDraft] = useState("");
  const [showAll, setShowAll] = useState(false);
  const hiddenRef = useRef<HTMLInputElement>(null);

  // A new default, e.g. after a save, replaces the edits.
  const [seenDefault, setSeenDefault] = useState(defaultValue);
  if (defaultValue !== seenDefault) {
    setSeenDefault(defaultValue);
    setSkills(parseSkills(defaultValue));
    setDraft("");
  }

  // «Отменить» resets the form: native fields go back, this one too.
  useEffect(() => {
    const owner = hiddenRef.current?.form;
    if (!owner) return;
    const handleReset = () => {
      setSkills(parseSkills(defaultValue));
      setDraft("");
    };
    owner.addEventListener("reset", handleReset);
    return () => owner.removeEventListener("reset", handleReset);
  }, [defaultValue]);

  // The form tracks unsaved changes through onInput: a click on a chip counts too.
  const change = (next: string[]) => {
    setSkills(next);
    hiddenRef.current?.dispatchEvent(new Event("input", { bubbles: true }));
  };

  const add = (text: string) => {
    change(addSkill(skills, text));
    setDraft("");
  };

  // A comma ends a skill, typed or pasted.
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const parts = event.target.value.split(",");
    const rest = parts.pop() ?? "";
    if (parts.length > 0) setSkills((current) => parts.reduce(addSkill, current));
    setDraft(rest);
  };

  const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && draft.trim()) {
      // Adds the skill instead of submitting the form.
      event.preventDefault();
      add(draft);
    } else if (event.key === "Backspace" && draft === "" && skills.length > 0) {
      change(skills.slice(0, -1));
    }
  };

  const typed = draft.trim().toLocaleLowerCase();
  const offered = SKILL_PRESETS.filter((skill) => !hasSkill(skills, skill) && skill.toLocaleLowerCase().includes(typed));
  // A few rows of the most popular; the rest on request. While something is
  // typed, every match shows: the list is already narrowed.
  const folded = !typed && !showAll && offered.length > PRESETS_SHOWN;
  const shown = folded ? offered.slice(0, PRESETS_SHOWN) : offered;

  return (
    <div className={scss.SkillsField}>
      <input ref={hiddenRef} type="hidden" name={name} value={joinSkills(addSkill(skills, draft))} />
      <div className={scss.tokens}>
        {skills.length > 0 && (
          <ul className={scss.list} aria-label="Ваши навыки">
            {skills.map((skill) => (
              <li key={skill}>
                <button
                  type="button"
                  className={scss.chip}
                  aria-label={`Убрать навык ${skill}`}
                  onClick={() => change(skills.filter((item) => item !== skill))}
                >
                  {skill}
                  <CloseIcon />
                </button>
              </li>
            ))}
          </ul>
        )}
        <input
          id={id}
          className={scss.input}
          aria-labelledby={labelledBy}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          value={draft}
          onChange={handleChange}
          onKeyDown={handleKey}
          maxLength={MAX_SKILL_LENGTH}
          placeholder={skills.length > 0 ? "Ещё навык" : "Свой навык, например Kafka"}
          autoComplete="off"
          spellCheck={false}
        />
        {draft.trim() && (
          <button type="button" className={scss.add} onClick={() => add(draft)}>
            Добавить
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className={form.error}>
          {error}
        </p>
      )}
      {offered.length > 0 && (
        <div className={scss.offered}>
          <span id={`${id}-offered`} className={scss.offeredTitle}>
            Популярные
          </span>
          <ul id={`${id}-presets`} className={scss.list} aria-labelledby={`${id}-offered`}>
            {shown.map((skill) => (
              <li key={skill}>
                <button type="button" className={scss.preset} aria-label={`Добавить навык ${skill}`} onClick={() => add(skill)}>
                  + {skill}
                </button>
              </li>
            ))}
          </ul>
          {!typed && offered.length > PRESETS_SHOWN && (
            <button
              type="button"
              className={scss.more}
              aria-expanded={showAll}
              aria-controls={`${id}-presets`}
              onClick={() => setShowAll((value) => !value)}
            >
              {showAll ? "Свернуть" : `Показать все (${offered.length})`}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default SkillsField;
