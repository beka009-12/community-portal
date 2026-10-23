"use client";

import { type FC, useRef, useState } from "react";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { getUsersListQueryKey, useUsersCreate } from "@/src/api/generated/endpoints/users/users";
import { UserCreateRole } from "@/src/api/generated/models";
import { generatePassword } from "@/src/lib/password";
import { parseUserCreate, USER_CREATE_FIELDS, type UserCreateValues } from "@/src/lib/validation/user";
import Field from "@/src/ui/form/Field";
import FormActions from "@/src/ui/form/FormActions";
import { useDialogForm } from "@/src/ui/form/use-dialog-form";
import form from "@/src/ui/form/form.module.scss";
import scss from "../Admin.module.scss";

export interface ICreatedUser {
  id: number | undefined;
  username: string;
  password: string;
}

interface IUserCreateFormProps {
  onCreated: (user: ICreatedUser) => void;
}

// POST users/ takes only the way in; the member fills in the profile.
const UserCreateForm: FC<IUserCreateFormProps> = ({ onCreated }) => {
  const choices = useChoices();
  const create = useUsersCreate();
  const created = useRef<ICreatedUser | null>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [initialPassword] = useState(generatePassword);
  const { ref, handleSubmit, pending, errors, message, id, control } = useDialogForm({
    fields: USER_CREATE_FIELDS,
    parse: parseUserCreate,
    save: async (values: UserCreateValues) => {
      const user = await create.mutateAsync({ data: values });
      created.current = { id: user.id, username: values.username, password: values.password };
    },
    onDone: () => {
      if (created.current) onCreated(created.current);
    },
    invalidate: [getUsersListQueryKey()],
  });

  const regenerate = () => {
    if (passwordRef.current) passwordRef.current.value = generatePassword();
  };

  return (
    <form ref={ref} className={form.grid} onSubmit={handleSubmit} noValidate>
      <Field label="Логин" htmlFor={id("username")} required error={errors.username} hint="Латиница, цифры и . @ + - _" full>
        <input {...control("username")} autoComplete="off" autoCapitalize="none" spellCheck={false} autoFocus />
      </Field>
      {/* Plain text: the admin hands it over, and a password manager shouldn't save it as theirs. */}
      <Field label="Пароль" htmlFor={id("password")} required error={errors.password} hint="Не короче 8 символов">
        <div className={scss.inline}>
          <input
            {...control("password")}
            ref={passwordRef}
            defaultValue={initialPassword}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
          />
          <button type="button" className={form.smallButton} onClick={regenerate}>
            Другой
          </button>
        </div>
      </Field>
      <Field label="Роль" htmlFor={id("role")} required error={errors.role}>
        <span className={form.select}>
          <select {...control("role")} defaultValue={UserCreateRole.Member}>
            {Object.values(UserCreateRole).map((value) => (
              <option key={value} value={value}>
                {choiceLabel(choices.data?.roles, value)}
              </option>
            ))}
          </select>
        </span>
      </Field>
      <FormActions submitLabel="Выдать логин" pending={pending} error={message} />
    </form>
  );
};

export default UserCreateForm;
