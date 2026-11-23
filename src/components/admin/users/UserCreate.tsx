"use client";

import { type FC, useState } from "react";
import Link from "next/link";
import Dialog from "@/src/ui/Dialog";
import form from "@/src/ui/form/form.module.scss";
import { PlusIcon } from "@/src/ui/icons";
import Credentials from "./Credentials";
import UserCreateForm, { type ICreatedUser } from "./UserCreateForm";

// The dialog ends on the login and password to hand over, not on the list.
const UserCreate: FC = () => {
  const [open, setOpen] = useState(false);
  const [created, setCreated] = useState<ICreatedUser | null>(null);

  const close = () => {
    setOpen(false);
    setCreated(null);
  };

  return (
    <>
      <button type="button" className={form.button} onClick={() => setOpen(true)}>
        <PlusIcon />
        Выдать логин
      </button>
      <Dialog open={open} title={created ? "Логин выдан" : "Новый участник"} onClose={close} confirmDiscard={!created}>
        {created ? (
          <div className={form.stack}>
            <Credentials username={created.username} password={created.password} />
            <div className={form.actions} data-actions>
              {created.id !== undefined && (
                <Link href={`/admin/users/${created.id}`} className={`${form.button} ${form.buttonGhost}`} onClick={close}>
                  Открыть карточку
                </Link>
              )}
              <button type="button" className={form.button} onClick={close}>
                Готово
              </button>
            </div>
          </div>
        ) : (
          <UserCreateForm onCreated={setCreated} />
        )}
      </Dialog>
    </>
  );
};

export default UserCreate;
