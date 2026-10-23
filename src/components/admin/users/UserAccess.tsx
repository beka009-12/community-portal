"use client";

import { type FC, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toError, toFormFailure } from "@/src/api/errors";
import { getUsersListQueryKey, getUsersReadQueryKey, useUsersDelete } from "@/src/api/generated/endpoints/users/users";
import type { UserDetail } from "@/src/api/generated/models";
import { patchUser } from "@/src/api/users";
import Section from "@/src/components/dashboard/Section";
import { generatePassword } from "@/src/lib/password";
import ConfirmButton from "@/src/ui/ConfirmButton";
import form from "@/src/ui/form/form.module.scss";
import Credentials from "./Credentials";

interface IUserAccessProps {
  user: UserDetail & { id: number };
}

// What only the admin does to someone else's account.
const UserAccess: FC<IUserAccessProps> = ({ user }) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const access = useMutation({ mutationFn: (isActive: boolean) => patchUser(user.id, { is_active: isActive }) });
  const remove = useUsersDelete();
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

  const deleteUser = async () => {
    try {
      await remove.mutateAsync({ id: user.id });
    } catch (error) {
      throw toError(error);
    }
    await queryClient.invalidateQueries({ queryKey: getUsersListQueryKey() });
    router.replace("/admin/users");
  };

  return (
    <>
      <Section
        title="Доступ"
        description={
          blocked
            ? "Аккаунт заблокирован: войти нельзя. Профиль, команды и проекты сохранены."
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
            onConfirm={block}
          />
        )}
      </Section>
      <Section
        title="Пароль"
        description="Старый перестанет работать. Новый покажем один раз — передайте его участнику."
      >
        <div className={form.stack}>
          <ConfirmButton label="Сменить пароль" confirmLabel="Да, сменить" pendingLabel="Меняем…" onConfirm={resetPassword} />
          {password && <Credentials username={user.username} password={password} />}
        </div>
      </Section>
      <Section
        title="Удаление"
        description="Аккаунт удалится вместе с профилем и пропадёт из команд и проектов. Восстановить нельзя: если человек просто ушёл, лучше заблокировать."
      >
        <ConfirmButton label="Удалить аккаунт" confirmLabel="Да, удалить навсегда" onConfirm={deleteUser} />
      </Section>
    </>
  );
};

export default UserAccess;
