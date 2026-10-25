"use client";

import { type FC, useState } from "react";
import scss from "./form/form.module.scss";

interface IConfirmButtonProps {
  label: string;
  confirmLabel: string;
  pendingLabel?: string;
  // Red for what can't be undone; neutral for what can (block, a new password).
  tone?: "danger" | "neutral";
  // Throws a user-facing message on failure.
  onConfirm: () => Promise<void>;
}

// Two-step inline confirm instead of a modal: the second click is the
// commitment, and "Отмена" sits right next to it.
const ConfirmButton: FC<IConfirmButtonProps> = ({
  label,
  confirmLabel,
  pendingLabel = "Удаляем…",
  tone = "danger",
  onConfirm,
}) => {
  const danger = tone === "danger";
  const [asking, setAsking] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setPending(true);
    try {
      await onConfirm();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Не удалось удалить. Попробуйте ещё раз.");
      setAsking(false);
    } finally {
      setPending(false);
    }
  };

  if (!asking) {
    return (
      <span className={scss.confirm}>
        <button
          type="button"
          className={`${scss.smallButton} ${danger ? scss.smallDanger : ""}`}
          onClick={() => {
            setError(null);
            setAsking(true);
          }}
        >
          {label}
        </button>
        {error && (
          <span role="alert" className={scss.error}>
            {error}
          </span>
        )}
      </span>
    );
  }

  return (
    <span className={scss.confirm}>
      <button
        type="button"
        className={`${scss.smallButton} ${danger ? scss.smallDangerSolid : scss.smallSolid}`}
        disabled={pending}
        aria-busy={pending}
        onClick={() => void confirm()}
      >
        {pending ? pendingLabel : confirmLabel}
      </button>
      <button type="button" className={scss.smallButton} disabled={pending} onClick={() => setAsking(false)}>
        Отмена
      </button>
    </span>
  );
};

export default ConfirmButton;
