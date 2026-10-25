"use client";

import type { FC } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toError } from "@/src/api/errors";
import { getUsersListQueryKey, useUsersDelete } from "@/src/api/generated/endpoints/users/users";
import ConfirmButton from "@/src/ui/ConfirmButton";
import DangerZone from "@/src/ui/DangerZone";

interface IUserDeleteProps {
  id: number;
}

// The end of the account's edit dialog, like every other delete.
const UserDelete: FC<IUserDeleteProps> = ({ id }) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const remove = useUsersDelete();

  const deleteUser = async () => {
    try {
      await remove.mutateAsync({ id });
    } catch (error) {
      throw toError(error);
    }
    await queryClient.invalidateQueries({ queryKey: getUsersListQueryKey() });
    router.replace("/admin/users");
  };

  return (
    <DangerZone text="Аккаунт удалится вместе с профилем и пропадёт из команд и проектов. Если человек просто ушёл, лучше заблокировать.">
      <ConfirmButton label="Удалить аккаунт" confirmLabel="Да, удалить навсегда" onConfirm={deleteUser} />
    </DangerZone>
  );
};

export default UserDelete;
