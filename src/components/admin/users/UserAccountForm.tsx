"use client";

import type { FC } from "react";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { getMeReadQueryKey } from "@/src/api/generated/endpoints/me/me";
import {
  getUsersListQueryKey,
  getUsersReadQueryKey,
  useUsersPartialUpdate,
} from "@/src/api/generated/endpoints/users/users";
import { type UserDetail, UserDetailRole } from "@/src/api/generated/models";
import { parseUserAccount, USER_ACCOUNT_FIELDS, type UserAccountValues } from "@/src/lib/validation/user";
import Field from "@/src/ui/form/Field";
import FormActions from "@/src/ui/form/FormActions";
import { useDialogForm } from "@/src/ui/form/use-dialog-form";
import form from "@/src/ui/form/form.module.scss";

interface IUserAccountFormProps {
  user: UserDetail & { id: number };
  self: boolean;
  onDone: () => void;
}

const UserAccountForm: FC<IUserAccountFormProps> = ({ user, self, onDone }) => {
  const choices = useChoices();
  const update = useUsersPartialUpdate();
  const { ref, handleSubmit, pending, errors, message, id, control } = useDialogForm({
    fields: USER_ACCOUNT_FIELDS,
    parse: parseUserAccount,
    save: (data: UserAccountValues) => update.mutateAsync({ id: user.id, data }),
    onDone,
    invalidate: [getUsersReadQueryKey(user.id), getUsersListQueryKey(), ...(self ? [getMeReadQueryKey()] : [])],
  });

  return (
    <form ref={ref} className={form.grid} onSubmit={handleSubmit} noValidate>
      <Field
        label="Логин"
        htmlFor={id("username")}
        required
        error={errors.username}
        hint="Участник входит с ним: сообщите, если поменяете"
        full
      >
        <input {...control("username")} defaultValue={user.username} autoComplete="off" autoCapitalize="none" spellCheck={false} />
      </Field>
      <Field label="Имя" htmlFor={id("first_name")} error={errors.first_name}>
        <input {...control("first_name")} defaultValue={user.first_name ?? ""} autoComplete="off" />
      </Field>
      <Field label="Фамилия" htmlFor={id("last_name")} error={errors.last_name}>
        <input {...control("last_name")} defaultValue={user.last_name ?? ""} autoComplete="off" />
      </Field>
      <Field label="Email" htmlFor={id("email")} error={errors.email}>
        <input {...control("email")} type="email" defaultValue={user.email ?? ""} autoComplete="off" spellCheck={false} />
      </Field>
      <Field
        label="Роль"
        htmlFor={id("role")}
        required
        error={errors.role}
        hint={self ? "Свою роль не поменять: так админка останется без вас" : undefined}
      >
        <span className={form.select}>
          <select {...control("role")} defaultValue={user.role ?? UserDetailRole.Member} disabled={self}>
            {Object.values(UserDetailRole).map((value) => (
              <option key={value} value={value}>
                {choiceLabel(choices.data?.roles, value)}
              </option>
            ))}
          </select>
        </span>
      </Field>
      <FormActions submitLabel="Сохранить" pending={pending} error={message} />
    </form>
  );
};

export default UserAccountForm;
