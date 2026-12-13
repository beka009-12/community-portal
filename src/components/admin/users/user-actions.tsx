"use client";

import { type FC, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toError, toFormFailure } from "@/src/api/errors";
import { getUsersListQueryKey, useUsersDelete } from "@/src/api/generated/endpoints/users/users";
import { type UserDetail, UserDetailRole } from "@/src/api/generated/models";
import { patchUser } from "@/src/api/users";
import ActionMenu, { type IActionMenuItem } from "@/src/ui/action-menu";
import ConfirmDialog from "@/src/ui/confirm-dialog";
import PasswordDialog from "./password-dialog";
import RoleDialog from "./role-dialog";
import { useRefreshUser } from "./use-refresh-user";

interface IUserActionsProps {
  user: UserDetail & { id: number };
}

type Action = "role" | "access" | "password" | "delete";

// What only the admin does to someone else's account: three dots beside
// their name, each action asks in its own dialog.
const UserActions: FC<IUserActionsProps> = ({ user }) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const refresh = useRefreshUser(user.id);
  const remove = useUsersDelete();
  const [action, setAction] = useState<Action | null>(null);
  const admin = user.role === UserDetailRole.Admin;
  const blocked = user.is_active === false;
  const login = `@${user.username}`;
  const close = () => setAction(null);

  const setAccess = async () => {
    try {
      await patchUser(user.id, { is_active: blocked });
    } catch (error) {
      throw toError(error);
    }
    await refresh();
  };

  const destroy = async () => {
    try {
      await remove.mutateAsync({ id: user.id });
    } catch (failure) {
      throw new Error(toFormFailure(failure, []).message ?? "Не удалось удалить аккаунт. Попробуйте ещё раз.");
    }
    await queryClient.invalidateQueries({ queryKey: getUsersListQueryKey() });
    router.replace("/admin/users");
  };

  const items: IActionMenuItem[] = [
    { key: "role", label: admin ? "Снять права администратора" : "Сделать администратором", onSelect: () => setAction("role") },
    { key: "password", label: "Сменить пароль", onSelect: () => setAction("password") },
    { key: "access", label: blocked ? "Разблокировать" : "Заблокировать", onSelect: () => setAction("access") },
    { key: "delete", label: "Удалить аккаунт", danger: true, onSelect: () => setAction("delete") },
  ];

  return (
    <>
      <ActionMenu label={`Действия с аккаунтом ${login}`} items={items} />
      <RoleDialog open={action === "role"} user={user} onChanged={refresh} onClose={close} />
      <PasswordDialog open={action === "password"} userId={user.id} username={user.username} onClose={close} />
      <ConfirmDialog
        open={action === "access"}
        title={blocked ? "Разблокировать аккаунт?" : "Заблокировать аккаунт?"}
        description={
          blocked
            ? `${login} снова сможет войти.`
            : `${login} не сможет войти. Профиль, команды и проекты сохранятся, разблокировать можно в любой момент.`
        }
        confirmLabel={blocked ? "Разблокировать" : "Заблокировать"}
        pendingLabel={blocked ? "Разблокируем…" : "Блокируем…"}
        tone="neutral"
        onConfirm={setAccess}
        onClose={close}
      />
      <ConfirmDialog
        open={action === "delete"}
        title="Удалить аккаунт?"
        description="Аккаунт удалится вместе с профилем и пропадёт из команд и проектов. Если человек просто ушёл, лучше заблокировать."
        confirmLabel="Удалить навсегда"
        onConfirm={destroy}
        onClose={close}
      />
    </>
  );
};

export default UserActions;
