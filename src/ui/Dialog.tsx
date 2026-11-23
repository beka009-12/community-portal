"use client";

import { type FC, type ReactNode, useEffect, useId, useRef } from "react";
import { CloseIcon } from "./icons";
import scss from "./Dialog.module.scss";

interface IDialogProps {
  open: boolean;
  title: string;
  // One or two sentences under the title: what the dialog is about, what
  // confirming does.
  description?: string;
  onClose: () => void;
  // Off for dialogs whose inputs aren't drafts, like a search box.
  confirmDiscard?: boolean;
  // Narrower than a short form for one picture ("sm"), wider for a long form ("md") or a big photo ("lg").
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

const DISCARD_QUESTION = "Закрыть без сохранения? Введённое пропадёт.";

// Native <dialog> + showModal(): focus trap, Esc and the top layer for free.
// `open` is the source of truth; the children mount only while it's open,
// so every opening starts with a clean form.
// Every dialog looks the same (spec 2026-11-23): the title and the close
// button, an optional description, the content, and its actions last
// (FormActions, or a block marked data-actions), pinned to the bottom of
// a phone's sheet.
const Dialog: FC<IDialogProps> = ({ open, title, description, onClose, confirmDiscard = true, size, children }) => {
  const ref = useRef<HTMLDialogElement>(null);
  // Something was typed since opening: a stray Esc or backdrop click
  // asks before throwing it away. A save closes through `open` instead.
  const touched = useRef(false);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      touched.current = false;
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const requestClose = () => {
    if (confirmDiscard && touched.current && !window.confirm(DISCARD_QUESTION)) return;
    onClose();
  };

  return (
    <dialog
      ref={ref}
      className={`${scss.Dialog} ${size ? scss[size] : ""}`}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onInput={(event) => {
        // Typing in a nested dialog isn't a draft of this one.
        if (event.target instanceof Element && event.target.closest("dialog") === ref.current) touched.current = true;
      }}
      // React bubbles cancel/close through the component tree (the native
      // events don't bubble), so a nested dialog closing would close this
      // one too: react only to our own <dialog>.
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        // Esc: decide here instead of letting the browser close it.
        event.preventDefault();
        requestClose();
      }}
      // Keeps `open` in sync if the browser closes it anyway.
      onClose={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onClick={(event) => {
        // A click on the backdrop lands on the <dialog> itself.
        if (event.target === ref.current) requestClose();
      }}
    >
      <div className={scss.inner}>
        <header className={scss.head}>
          <h2 id={titleId} className={scss.title}>
            {title}
          </h2>
          <button type="button" className={scss.close} onClick={requestClose} aria-label="Закрыть">
            <CloseIcon />
          </button>
        </header>
        {description && (
          <p id={descriptionId} className={scss.description}>
            {description}
          </p>
        )}
        {open && children}
      </div>
    </dialog>
  );
};

export default Dialog;
