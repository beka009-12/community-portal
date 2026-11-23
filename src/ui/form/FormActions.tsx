import type { FC } from "react";
import scss from "./form.module.scss";

interface IFormActionsProps {
  submitLabel: string;
  pending: boolean;
  error?: string;
  // Shown after a successful submit, e.g. "Сохранено".
  done?: string;
  onCancel?: () => void;
  // Dialogs end on the right; inline forms in a section start on the left,
  // the main button first.
  align?: "start" | "end";
}

const FormActions: FC<IFormActionsProps> = ({ submitLabel, pending, error, done, onCancel, align = "end" }) => {
  const status = (
    <span role="status" className={scss.saved}>
      {done && !pending && !error ? done : null}
    </span>
  );
  const cancel = onCancel && (
    <button type="button" className={`${scss.button} ${scss.buttonGhost}`} disabled={pending} onClick={onCancel}>
      Отмена
    </button>
  );
  const submit = (
    <button type="submit" className={scss.button} disabled={pending} aria-busy={pending}>
      {pending ? "Сохраняем…" : submitLabel}
    </button>
  );

  return (
    <div className={`${scss.actions} ${align === "start" ? scss.actionsStart : ""}`} data-actions>
      {error && !pending && (
        <p role="alert" className={scss.alert}>
          {error}
        </p>
      )}
      {align === "start" ? (
        <>
          {submit}
          {cancel}
          {status}
        </>
      ) : (
        <>
          {status}
          {cancel}
          {submit}
        </>
      )}
    </div>
  );
};

export default FormActions;
