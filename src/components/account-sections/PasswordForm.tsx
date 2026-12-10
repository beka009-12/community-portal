"use client";

import { type FC, type FormEvent, useState } from "react";
import { endSessionAfterPasswordChange } from "@/src/actions/auth";
import { toFormFailure, type FormFailure } from "@/src/api/errors";
import { useMePasswordCreate, useMeRead } from "@/src/api/generated/endpoints/me/me";
import { parsePasswordChange } from "@/src/lib/validation/account";
import Dialog from "@/src/ui/Dialog";
import Field from "@/src/ui/form/Field";
import FormActions from "@/src/ui/form/FormActions";
import scss from "@/src/ui/form/form.module.scss";

const FIELDS = ["old_password", "new_password", "new_password_repeat"] as const;
type PasswordField = (typeof FIELDS)[number];

const NO_ERRORS: FormFailure = { fieldErrors: {} };

// Folded into one button until it's needed: most visits don't change it.
const PasswordForm: FC = () => {
  const me = useMeRead();
  const change = useMePasswordCreate();
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [failure, setFailure] = useState<FormFailure>(NO_ERRORS);
  const errors = change.isPending ? {} : failure.fieldErrors;

  const control = (name: PasswordField) => ({
    id: `password-${name}`,
    name,
    type: visible ? "text" : "password",
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `password-${name}-error` : undefined,
  });

  const close = () => {
    setOpen(false);
    setVisible(false);
    setFailure(NO_ERRORS);
  };

  // Passwords never go into state: the form holds them until it unmounts.
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parsePasswordChange(new FormData(event.currentTarget));
    if (!parsed.success) {
      setFailure({ fieldErrors: parsed.fieldErrors });
      return;
    }
    setFailure(NO_ERRORS);
    try {
      await change.mutateAsync({ data: parsed.data });
    } catch (error) {
      setFailure(toFormFailure(error, FIELDS));
      return;
    }
    await endSessionAfterPasswordChange();
  };

  return (
    <>
      <button
        type="button"
        className={`${scss.button} ${scss.buttonGhost}`}
        aria-haspopup="dialog"
        aria-label="Сменить пароль"
        onClick={() => setOpen(true)}
      >
        Сменить
      </button>
      <Dialog
        open={open}
        title="Смена пароля"
        description="Нужен текущий пароль. После смены придётся войти заново."
        onClose={close}
      >
        <form className={scss.stack} onSubmit={handleSubmit} noValidate>
          {/* Tells password managers whose password this is; never sent to the API. */}
          <input type="text" name="username" autoComplete="username" defaultValue={me.data?.username} hidden readOnly />
          <Field label="Текущий пароль" htmlFor="password-old_password" required error={errors.old_password}>
            <input {...control("old_password")} autoComplete="current-password" autoFocus />
          </Field>
          <div className={scss.grid}>
            <Field label="Новый пароль" htmlFor="password-new_password" required error={errors.new_password} hint="Не короче 8 символов">
              <input {...control("new_password")} autoComplete="new-password" />
            </Field>
            <Field label="Ещё раз" htmlFor="password-new_password_repeat" required error={errors.new_password_repeat}>
              <input {...control("new_password_repeat")} autoComplete="new-password" />
            </Field>
          </div>
          <label className={scss.check}>
            <input type="checkbox" checked={visible} onChange={(event) => setVisible(event.target.checked)} />
            Показать пароли
          </label>
          <FormActions submitLabel="Сменить пароль" pending={change.isPending} error={failure.message} />
        </form>
      </Dialog>
    </>
  );
};

export default PasswordForm;
