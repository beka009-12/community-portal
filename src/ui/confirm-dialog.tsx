"use client";

import { type FC, useState } from "react";
import Dialog from "./Dialog";
import scss from "./form/form.module.scss";

export interface IConfirmDialogProps {
  open: boolean;
  // The dialog's question: «Удалить задачу?».
  title: string;
  // What happens, in a sentence or two.
  description?: string;
  // The dialog's button names the action again («Удалить задачу»), never «Да».
  confirmLabel: string;
  pendingLabel?: string;
  // Red for what can't be undone; neutral for what can (block, a new password).
  tone?: "danger" | "neutral";
  // Throws a user-facing message on failure.
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

// The question before an action that's hard to take back (user, 2026-11-23:
// every confirmation is a modal), opened by whatever owns `open`.
const ConfirmDialog: FC<IConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel,
  pendingLabel = "Удаляем…",
  tone = "danger",
  onConfirm,
  onClose,
}) => {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    if (pending) return;
    setError(null);
    onClose();
  };

  const confirm = async () => {
    setPending(true);
    setError(null);
    try {
      await onConfirm();
      onClose();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Не получилось. Попробуйте ещё раз.");
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog open={open} title={title} description={description} size="sm" confirmDiscard={false} onClose={close}>
      <div className={scss.actions} data-actions>
        {error && (
          <p role="alert" className={scss.alert}>
            {error}
          </p>
        )}
        <button type="button" className={`${scss.button} ${scss.buttonGhost}`} disabled={pending} onClick={close}>
          Отмена
        </button>
        <button
          type="button"
          className={`${scss.button} ${tone === "danger" ? scss.buttonDangerSolid : ""}`}
          disabled={pending}
          aria-busy={pending}
          onClick={() => void confirm()}
        >
          {pending ? pendingLabel : confirmLabel}
        </button>
      </div>
    </Dialog>
  );
};

export default ConfirmDialog;
