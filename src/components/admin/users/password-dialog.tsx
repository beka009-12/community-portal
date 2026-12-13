"use client";

import { type FC, useState } from "react";
import { toFormFailure } from "@/src/api/errors";
import { patchUser } from "@/src/api/users";
import { generatePassword } from "@/src/lib/password";
import Dialog from "@/src/ui/Dialog";
import form from "@/src/ui/form/form.module.scss";
import Credentials from "./Credentials";

interface IPasswordDialogProps {
  open: boolean;
  userId: number;
  username: string;
  onClose: () => void;
}

// Asks first, then shows the new login and password in the same modal,
// the only time they're ever shown (the API never returns a password).
const PasswordDialog: FC<IPasswordDialogProps> = ({ open, userId, username, onClose }) => {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState<string | null>(null);

  const close = () => {
    if (pending) return;
    setError(null);
    setPassword(null);
    onClose();
  };

  const reset = async () => {
    const next = generatePassword();
    setPending(true);
    setError(null);
    try {
      await patchUser(userId, { password: next });
      setPassword(next);
    } catch (failure) {
      setError(toFormFailure(failure, ["password"]).message ?? "Не удалось сменить пароль. Попробуйте ещё раз.");
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog
      open={open}
      title={password ? "Новый пароль" : "Сменить пароль?"}
      description={password ? undefined : `Старый пароль @${username} перестанет работать сразу. Новый покажем один раз.`}
      size="sm"
      confirmDiscard={false}
      onClose={close}
    >
      {password ? (
        <div className={form.stack}>
          <Credentials username={username} password={password} />
          <div className={form.actions} data-actions>
            <button type="button" className={form.button} onClick={close}>
              Готово
            </button>
          </div>
        </div>
      ) : (
        <div className={form.actions} data-actions>
          {error && (
            <p role="alert" className={form.alert}>
              {error}
            </p>
          )}
          <button type="button" className={`${form.button} ${form.buttonGhost}`} disabled={pending} onClick={close}>
            Отмена
          </button>
          <button type="button" className={form.button} disabled={pending} aria-busy={pending} onClick={() => void reset()}>
            {pending ? "Меняем…" : "Сменить пароль"}
          </button>
        </div>
      )}
    </Dialog>
  );
};

export default PasswordDialog;
