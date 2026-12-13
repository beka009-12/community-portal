"use client";

import { type FC, useState, useTransition } from "react";
import { logout } from "@/src/actions/auth";
import { toFormFailure } from "@/src/api/errors";
import { useMeDelete, useMeRead } from "@/src/api/generated/endpoints/me/me";
import SettingButton from "@/src/components/dashboard/setting-button";
import SettingRow from "@/src/components/dashboard/SettingRow";
import Dialog from "@/src/ui/Dialog";
import scss from "@/src/ui/form/form.module.scss";
import { TrashIcon } from "@/src/ui/icons";

const TITLE = "Удаление аккаунта";

// Asks in a dialog, which says what goes with the account: the row itself
// is the button.
const DeleteAccount: FC = () => {
  const me = useMeRead();
  const remove = useMeDelete();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leaving, startLeaving] = useTransition();
  const busy = remove.isPending || leaving;

  // The admin account keeps the whole cabinet running: it isn't removed from here.
  if (me.data?.role === "Admin") {
    return <SettingRow inline title={TITLE} description="Недоступно администратору." />;
  }

  const close = () => {
    if (busy) return;
    setOpen(false);
    setError(null);
  };

  const confirm = async () => {
    setError(null);
    try {
      await remove.mutateAsync();
    } catch (failure) {
      setError(toFormFailure(failure, []).message ?? "Не удалось удалить аккаунт. Попробуйте ещё раз.");
      return;
    }
    // The account is gone: drop the session cookies and leave the cabinet.
    startLeaving(async () => {
      await logout();
    });
  };

  return (
    <>
      <SettingButton
        title="Удалить аккаунт"
        icon={<TrashIcon />}
        tone="danger"
        disabled={me.isPending}
        onClick={() => setOpen(true)}
      />
      <Dialog
        open={open}
        title="Удалить аккаунт?"
        description="Профиль пропадёт с витрины, из команд и проектов. Восстановить его нельзя."
        size="sm"
        confirmDiscard={false}
        onClose={close}
      >
        <div className={scss.actions} data-actions>
          {error && (
            <p role="alert" className={scss.alert}>
              {error}
            </p>
          )}
          <button type="button" className={`${scss.button} ${scss.buttonGhost}`} disabled={busy} onClick={close}>
            Отмена
          </button>
          <button
            type="button"
            className={`${scss.button} ${scss.buttonDangerSolid}`}
            disabled={busy}
            aria-busy={busy}
            onClick={() => void confirm()}
          >
            {busy ? "Удаляем…" : "Удалить навсегда"}
          </button>
        </div>
      </Dialog>
    </>
  );
};

export default DeleteAccount;
