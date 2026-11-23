"use client";

import { type FC, useState } from "react";
import { useFormStatus } from "react-dom";
import { logout } from "@/src/actions/auth";
import Dialog from "@/src/ui/Dialog";
import form from "@/src/ui/form/form.module.scss";
import { LogoutIcon } from "@/src/ui/icons";

const LeaveButton: FC = () => {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={form.button} disabled={pending} aria-busy={pending}>
      {pending ? "Выходим…" : "Выйти"}
    </button>
  );
};

// The profile's and the settings' way out: asks first, since a stray tap
// on a phone would mean signing in again.
const LogoutButton: FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className={`${form.button} ${form.buttonGhost}`} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <LogoutIcon />
        Выйти
      </button>
      <Dialog open={open} title="Выйти из аккаунта?" size="sm" confirmDiscard={false} onClose={() => setOpen(false)}>
        <p className={form.hint}>На этом устройстве нужно будет войти заново.</p>
        <form action={logout} className={form.actions} data-actions>
          <button type="button" className={`${form.button} ${form.buttonGhost}`} onClick={() => setOpen(false)}>
            Отмена
          </button>
          <LeaveButton />
        </form>
      </Dialog>
    </>
  );
};

export default LogoutButton;
