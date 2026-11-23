"use client";

import { type FC, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toFormFailure } from "@/src/api/errors";
import { getUsersListQueryKey, useUsersDelete } from "@/src/api/generated/endpoints/users/users";
import Dialog from "@/src/ui/Dialog";
import form from "@/src/ui/form/form.module.scss";

interface IUserDeleteProps {
  id: number;
}

// Beside «Заблокировать» (spec 2026-11-23): the admin doesn't edit a
// member's data, only blocks, deletes or resets the password. Asks in a
// dialog, which points to blocking for someone who just left.
const UserDelete: FC<IUserDeleteProps> = ({ id }) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const remove = useUsersDelete();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    if (remove.isPending) return;
    setOpen(false);
    setError(null);
  };

  const confirm = async () => {
    setError(null);
    try {
      await remove.mutateAsync({ id });
    } catch (failure) {
      setError(toFormFailure(failure, []).message ?? "Не удалось удалить аккаунт. Попробуйте ещё раз.");
      return;
    }
    await queryClient.invalidateQueries({ queryKey: getUsersListQueryKey() });
    router.replace("/admin/users");
  };

  return (
    <>
      <button type="button" className={`${form.smallButton} ${form.smallDanger}`} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Удалить
      </button>
      <Dialog
        open={open}
        title="Удалить аккаунт?"
        description="Аккаунт удалится вместе с профилем и пропадёт из команд и проектов. Если человек просто ушёл, лучше заблокировать."
        size="sm"
        confirmDiscard={false}
        onClose={close}
      >
        <div className={form.actions} data-actions>
          {error && (
            <p role="alert" className={form.alert}>
              {error}
            </p>
          )}
          <button type="button" className={`${form.button} ${form.buttonGhost}`} disabled={remove.isPending} onClick={close}>
            Отмена
          </button>
          <button
            type="button"
            className={`${form.button} ${form.buttonDangerSolid}`}
            disabled={remove.isPending}
            aria-busy={remove.isPending}
            onClick={() => void confirm()}
          >
            {remove.isPending ? "Удаляем…" : "Удалить навсегда"}
          </button>
        </div>
      </Dialog>
    </>
  );
};

export default UserDelete;
