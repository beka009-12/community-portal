"use client";

import { type ReactNode, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toFormFailure } from "@/src/api/errors";
import { getMeReadQueryKey, useMeRead } from "@/src/api/generated/endpoints/me/me";
import type { Me } from "@/src/api/generated/models";
import Section from "@/src/components/dashboard/Section";
import ConfirmButton from "@/src/ui/ConfirmButton";
import DangerZone from "@/src/ui/DangerZone";
import Dialog from "@/src/ui/Dialog";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";

interface IRow {
  id?: number;
}

export interface IItemActions<T> {
  edit: (row: T) => void;
  add: () => void;
}

interface IResumeSectionProps<T extends IRow> {
  title: string;
  description: string;
  dialogTitles: { create: string; edit: string };
  rows: (me: Me) => T[];
  // Draws the rows (timeline, chips or tiles) with its own "add" control.
  renderItems: (rows: T[], actions: IItemActions<T>) => ReactNode;
  renderForm: (row: T | null, onDone: () => void) => ReactNode;
  remove: (id: string) => Promise<unknown>;
}

// One résumé section: its rows from GET me/ and one dialog for adding
// (row = null) or editing a row. Deleting lives in that dialog, so the list
// itself stays free of buttons.
export default function ResumeSection<T extends IRow>({
  title,
  description,
  dialogTitles,
  rows,
  renderItems,
  renderForm,
  remove,
}: IResumeSectionProps<T>) {
  const me = useMeRead();
  const queryClient = useQueryClient();
  // undefined: closed; null: adding; a row: editing it.
  const [editing, setEditing] = useState<T | null | undefined>(undefined);
  const close = () => setEditing(undefined);

  const handleRemove = async (row: T) => {
    try {
      await remove(String(row.id));
    } catch (error) {
      throw new Error(toFormFailure(error, []).message);
    }
    await queryClient.invalidateQueries({ queryKey: getMeReadQueryKey() });
    close();
  };

  return (
    <Section title={title} description={description}>
      {me.isPending ? (
        <FormSkeleton rows={2} />
      ) : me.isError ? (
        <LoadError onRetry={() => void me.refetch()} />
      ) : (
        renderItems(rows(me.data), { edit: setEditing, add: () => setEditing(null) })
      )}
      <Dialog open={editing !== undefined} title={editing ? dialogTitles.edit : dialogTitles.create} onClose={close}>
        {editing !== undefined && renderForm(editing, close)}
        {editing && (
          <DangerZone text="Запись пропадёт из резюме и с вашей страницы на витрине.">
            <ConfirmButton
              label="Удалить из резюме"
              title="Удалить запись?"
              description="Она пропадёт из резюме и с вашей страницы на витрине."
              confirmLabel="Удалить"
              onConfirm={() => handleRemove(editing)}
            />
          </DangerZone>
        )}
      </Dialog>
    </Section>
  );
}
