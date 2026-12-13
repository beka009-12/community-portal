"use client";

import { type FC, useState } from "react";
import { toFormFailure } from "@/src/api/errors";
import { type UserDetail, UserDetailRole } from "@/src/api/generated/models";
import { patchUser } from "@/src/api/users";
import Dialog from "@/src/ui/Dialog";
import form from "@/src/ui/form/form.module.scss";
import scss from "./role-dialog.module.scss";

interface IRoleDialogProps {
  open: boolean;
  user: UserDetail & { id: number };
  // Reloads the page's user and the list once the role has changed.
  onChanged: () => Promise<unknown>;
  onClose: () => void;
}

// Any admin gives or takes admin rights, both ways, someone else's only
// (the menu isn't on one's own page). Giving them asks with a warning: the
// new admin can do everything, taking rights away too.
const RoleDialog: FC<IRoleDialogProps> = ({ open, user, onChanged, onClose }) => {
  const admin = user.role === UserDetailRole.Admin;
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
      await patchUser(user.id, { role: admin ? UserDetailRole.Member : UserDetailRole.Admin });
      await onChanged();
      onClose();
    } catch (failure) {
      const { message, fieldErrors } = toFormFailure(failure, ["role"]);
      setError(fieldErrors.role ?? message ?? "Не удалось изменить права. Попробуйте ещё раз.");
    } finally {
      setPending(false);
    }
  };

  const login = `@${user.username}`;

  return (
    <Dialog
      open={open}
      title={admin ? "Снять права администратора?" : "Сделать администратором?"}
      description={
        admin
          ? `${login} станет участником и потеряет доступ к админке. Если профиль заполнен, карточка будет видна на витрине.`
          : `${login} получит полный доступ к админке.`
      }
      size="sm"
      confirmDiscard={false}
      onClose={close}
    >
      {!admin && (
        <div className={scss.warning}>
          <p className={scss.warningTitle}>Права администратора дают:</p>
          <ul className={scss.warningList}>
            <li>блокировку и удаление любых аккаунтов, смену паролей;</li>
            <li>управление командами, проектами и заявками клиентов;</li>
            <li>назначение и снятие администраторов, в том числе вас.</li>
          </ul>
          {!user.show_on_showcase && <p>Карточка скроется с витрины, пока {login} не включит показ в своём профиле.</p>}
        </div>
      )}
      <div className={form.actions} data-actions>
        {error && (
          <p role="alert" className={form.alert}>
            {error}
          </p>
        )}
        <button type="button" className={`${form.button} ${form.buttonGhost}`} disabled={pending} onClick={close}>
          Отмена
        </button>
        <button type="button" className={form.button} disabled={pending} aria-busy={pending} onClick={() => void confirm()}>
          {pending ? "Меняем…" : admin ? "Снять права" : "Сделать администратором"}
        </button>
      </div>
    </Dialog>
  );
};

export default RoleDialog;
