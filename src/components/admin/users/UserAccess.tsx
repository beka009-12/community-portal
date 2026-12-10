"use client";

import type { FC } from "react";
import { useMutation } from "@tanstack/react-query";
import { toError, toFormFailure } from "@/src/api/errors";
import type { UserDetail } from "@/src/api/generated/models";
import { patchUser } from "@/src/api/users";
import Section from "@/src/components/dashboard/Section";
import SettingRow from "@/src/components/dashboard/SettingRow";
import ConfirmButton from "@/src/ui/ConfirmButton";
import form from "@/src/ui/form/form.module.scss";
import PasswordReset from "./PasswordReset";
import UserDelete from "./UserDelete";
import UserRole from "./UserRole";
import { useRefreshUser } from "./use-refresh-user";

interface IUserAccessProps {
  user: UserDetail & { id: number };
}

// What only the admin does to someone else's account.
const UserAccess: FC<IUserAccessProps> = ({ user }) => {
  const refresh = useRefreshUser(user.id);
  const access = useMutation({ mutationFn: (isActive: boolean) => patchUser(user.id, { is_active: isActive }) });
  const blocked = user.is_active === false;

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
            title="Заблокировать аккаунт?"
            description={`@${user.username} не сможет войти. Профиль, команды и проекты сохранятся, разблокировать можно в любой момент.`}
            confirmLabel="Заблокировать"
            pendingLabel="Блокируем…"
            tone="neutral"
            onConfirm={block}
          />
        )}
        <UserDelete id={user.id} />
      </SettingRow>
      <SettingRow title="Пароль" description="Старый перестанет работать. Новый покажем один раз: передайте его участнику.">
        <PasswordReset userId={user.id} username={user.username} />
      </SettingRow>
    </Section>
  );
};

export default UserAccess;
