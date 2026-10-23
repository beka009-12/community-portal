"use client";

import { type FC, useState, useTransition } from "react";
import { logout } from "@/src/actions/auth";
import { toFormFailure } from "@/src/api/errors";
import { useMeDelete, useMeRead } from "@/src/api/generated/endpoints/me/me";
import scss from "@/src/ui/form/form.module.scss";

// Two-step inline confirm instead of a modal: the second click is the
// commitment, and "Отмена" sits right next to it.
const DeleteAccount: FC = () => {
  const me = useMeRead();
  const remove = useMeDelete();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leaving, startLeaving] = useTransition();
  const busy = remove.isPending || leaving;

  // The admin account keeps the whole cabinet running: it isn't removed from here.
  if (me.data?.role === "Admin") {
    return <p className={scss.hint}>Аккаунт администратора нельзя удалить из кабинета.</p>;
  }

  const confirm = async () => {
    setError(null);
    try {
      await remove.mutateAsync();
    } catch (failure) {
      setError(toFormFailure(failure, []).message ?? null);
      setAsking(false);
      return;
    }
    // The account is gone: drop the session cookies and leave the cabinet.
    startLeaving(async () => {
      await logout();
    });
  };

  return (
    <div className={scss.stack}>
      {error && (
        <p role="alert" className={scss.alert}>
          {error}
        </p>
      )}
      {asking ? (
        <div className={scss.confirm}>
          <button
            type="button"
            className={`${scss.button} ${scss.buttonDangerSolid}`}
            disabled={busy}
            aria-busy={busy}
            onClick={() => void confirm()}
          >
            {busy ? "Удаляем…" : "Да, удалить навсегда"}
          </button>
          <button type="button" className={`${scss.button} ${scss.buttonGhost}`} disabled={busy} onClick={() => setAsking(false)}>
            Отмена
          </button>
        </div>
      ) : (
        <div className={scss.confirm}>
          <button
            type="button"
            className={`${scss.button} ${scss.buttonDanger}`}
            disabled={me.isPending}
            onClick={() => setAsking(true)}
          >
            Удалить аккаунт
          </button>
        </div>
      )}
    </div>
  );
};

export default DeleteAccount;
