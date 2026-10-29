"use client";

import { type FC, type KeyboardEvent, type ToggleEvent, useEffect, useId, useRef, useState } from "react";
import { ChevronDownIcon } from "./icons";
import scss from "./Select.module.scss";

export interface ISelectOption {
  value: string;
  label: string;
}

interface ISelectProps {
  options: readonly ISelectOption[];
  // Controlled when `value` is passed; otherwise starts at `defaultValue`.
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  // In a form: `name` sends the value through a hidden input, like a native
  // <select>; `id` pairs with <label htmlFor>.
  name?: string;
  id?: string;
  // Shown while nothing is chosen.
  placeholder?: string;
  disabled?: boolean;
  // A form field, or a filter pill in a toolbar.
  look?: "field" | "pill";
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

// Room the list wants below the button before it opens upward.
const PANEL_SPACE = 240;
const GAP = 6;
const EDGE = 16;

// The browser's own list ignores the theme, so this one is drawn by hand.
// It opens as a popover: in the top layer, above a modal <dialog> and
// outside any scrolling box that would cut it off.
const Select: FC<ISelectProps> = ({
  options,
  value,
  defaultValue = "",
  onChange,
  name,
  id,
  placeholder = "Выберите",
  disabled = false,
  look = "field",
  className = "",
  "aria-label": ariaLabel,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
}) => {
  const ownId = useId();
  const triggerId = id ?? `${ownId}-select`;
  const listId = `${ownId}-list`;
  const [inner, setInner] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = value ?? inner;
  const selected = options.find((option) => option.value === current);

  // A new default, e.g. after a save, replaces the uncontrolled choice.
  const [seenDefault, setSeenDefault] = useState(defaultValue);
  if (defaultValue !== seenDefault) {
    setSeenDefault(defaultValue);
    setInner(defaultValue);
  }

  // form.reset() puts native fields back to their defaults; this one too.
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const handleReset = () => setInner(defaultValue);
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, [defaultValue]);

  // A page or dialog scrolled under an open list would leave it behind.
  useEffect(() => {
    if (!open) return;
    const hide = (event: Event) => {
      if (event.target instanceof Node && panelRef.current?.contains(event.target)) return;
      panelRef.current?.hidePopover();
    };
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, [open]);

  // Under the button, or above it when the screen ends too soon.
  const place = () => {
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) return;
    const rect = trigger.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    const upward = below < PANEL_SPACE && rect.top > below;
    panel.style.left = `${rect.left}px`;
    panel.style.minWidth = `${rect.width}px`;
    panel.style.maxWidth = `${Math.max(rect.width, window.innerWidth - rect.left - EDGE)}px`;
    panel.style.top = upward ? "auto" : `${rect.bottom + GAP}px`;
    panel.style.bottom = upward ? `${window.innerHeight - rect.top + GAP}px` : "auto";
    panel.style.maxHeight = `${Math.min(320, (upward ? rect.top : below) - GAP - EDGE)}px`;
  };

  const focusOption = (index: number) => optionRefs.current[index]?.focus();

  const handleToggle = (event: ToggleEvent<HTMLDivElement>) => {
    const opened = event.newState === "open";
    setOpen(opened);
    if (opened) focusOption(Math.max(0, options.findIndex((option) => option.value === current)));
  };

  const close = () => {
    panelRef.current?.hidePopover();
    triggerRef.current?.focus();
  };

  const choose = (next: string) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
    close();
    // Forms watch typing through onInput: unsaved changes, the dialog's
    // question before closing.
    inputRef.current?.dispatchEvent(new Event("input", { bubbles: true }));
  };

  // A letter jumps to the next option that starts with it.
  const jump = (key: string, from: number) => {
    const letter = key.toLocaleLowerCase();
    for (let step = 1; step <= options.length; step += 1) {
      const index = (from + step) % options.length;
      if (options[index].label.toLocaleLowerCase().startsWith(letter)) {
        focusOption(index);
        return;
      }
    }
  };

  const handleTriggerKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      panelRef.current?.showPopover();
    }
  };

  const handleOptionKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(index + 1, last),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      focusOption(moves[event.key]);
    } else if (event.key === "Escape" || event.key === "Tab") {
      // Handled here, so Esc closes the list and not the dialog under it.
      event.preventDefault();
      close();
    } else if (event.key.length === 1 && event.key !== " ") {
      jump(event.key, index);
    }
  };

  const pill = look === "pill";
  const triggerClass = [
    pill ? scss.pill : scss.field,
    // A pill with a value is a filter in use: it stands out like a pressed one.
    pill && current !== "" ? scss.pillOn : "",
  ].join(" ");

  return (
    <div className={`${scss.Select} ${className}`}>
      {/* A disabled native <select> sends nothing; neither does this. */}
      {name && !disabled && <input ref={inputRef} type="hidden" name={name} value={current} />}
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        className={triggerClass}
        popoverTarget={listId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        onKeyDown={handleTriggerKey}
      >
        <span className={`${scss.value} ${selected ? "" : scss.placeholder}`}>{selected?.label ?? placeholder}</span>
        <span className={`${scss.chevron} ${open ? scss.chevronOpen : ""}`}>
          <ChevronDownIcon />
        </span>
      </button>
      <div
        ref={panelRef}
        id={listId}
        popover="auto"
        role="listbox"
        aria-labelledby={triggerId}
        className={scss.panel}
        onBeforeToggle={(event) => {
          if (event.newState === "open") place();
        }}
        onToggle={handleToggle}
      >
        {options.map((option, index) => (
          <button
            key={option.value}
            ref={(node) => {
              optionRefs.current[index] = node;
            }}
            type="button"
            role="option"
            tabIndex={-1}
            aria-selected={option.value === current}
            className={scss.option}
            onClick={() => choose(option.value)}
            onKeyDown={(event) => handleOptionKey(event, index)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Select;
