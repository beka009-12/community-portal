"use client";

import { type FC, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toError, toFormFailure } from "@/src/api/errors";
import { getUsersListQueryKey, getUsersReadQueryKey } from "@/src/api/generated/endpoints/users/users";
import type { UserDetail } from "@/src/api/generated/models";
import { patchUser } from "@/src/api/users";
import Section from "@/src/components/dashboard/Section";
import SettingRow from "@/src/components/dashboard/SettingRow";
import { generatePassword } from "@/src/lib/password";
import ConfirmButton from "@/src/ui/ConfirmButton";
import form from "@/src/ui/form/form.module.scss";
import Credentials from "./Credentials";
import UserDelete from "./UserDelete";
import UserRole from "./UserRole";

interface IUserAccessProps {
  user: UserDetail & { id: number };
}

// What only the admin does to someone else's account.
const UserAccess: FC<IUserAccessProps> = ({ user }) => {
  const queryClient = useQueryClient();
  const access = useMutation({ mutationFn: (isActive: boolean) => patchUser(user.id, { is_active: isActive }) });
  const [password, setPassword] = useState<string | null>(null);
  const blocked = user.is_active === false;

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: getUsersReadQueryKey(user.id) }),
      queryClient.invalidateQueries({ queryKey: getUsersListQueryKey() }),
    ]);

  const block = async () => {
    try {
      await access.mutateAsync(false);
    } catch (error) {
      throw toError(error);
    }
    await refresh();
  };

  const unblock = async () => {
    try {
      await access.mutateAsync(true);
    } catch {
      // Shown next to the button from access.error.
      return;
    }
    await refresh();
  };

  const resetPassword = async () => {
    const next = generatePassword();
    try {
      await patchUser(user.id, { password: next });
    } catch (error) {
      throw toError(error);
    }
    setPassword(next);
  };


  return (
    <Section title="Доступ">
      <UserRole user={user} onChanged={refresh} />
      <SettingRow
        title={blocked ? "Аккаунт заблокирован" : "Блокировка и удаление"}
        description={
          blocked
            ? "Войти нельзя. Профиль, команды и проекты сохранены."
            : "Заблокированный участник не сможет войти. Профиль, команды и проекты останутся."
        }
      >
        {blocked ? (
          <div className={form.confirm}>
            <button
              type="button"
              className={form.smallButton}
              disabled={access.isPending}
              aria-busy={access.isPending}
              onClick={() => void unblock()}
            >
              {access.isPending ? "Разблокируем…" : "Разблокировать"}
            </button>
            {access.isError && (
              <span role="alert" className={form.error}>
                {toFormFailure(access.error, []).message}
              </span>
            )}
          </div>
        ) : (
          <ConfirmButton
            label="Заблокировать"
            confirmLabel="Да, заблокировать"
            pendingLabel="Блокируем…"
            tone="neutral"
            onConfirm={block}
          />
        )}
        <UserDelete id={user.id} />
      </SettingRow>
      <SettingRow title="Пароль" description="Старый перестанет работать. Новый покажем один раз: передайте его участнику.">
        <ConfirmButton label="Сменить пароль" confirmLabel="Да, сменить" pendingLabel="Меняем…" tone="neutral" onConfirm={resetPassword} />
      </SettingRow>
      {password && <Credentials username={user.username} password={password} />}
    </Section>
  );
};

export default UserAccess;
