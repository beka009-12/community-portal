"use client";

import { type ChangeEvent, type FC, useRef } from "react";
import Image from "next/image";
import { IMAGE_ACCEPT } from "@/src/lib/validation/form";
import ConfirmButton from "@/src/ui/ConfirmButton";
import Dialog from "@/src/ui/Dialog";
import form from "@/src/ui/form/form.module.scss";
import AvatarEditor from "./AvatarEditor";
import scss from "./AvatarDialog.module.scss";

interface IAvatarDialogProps {
  open: boolean;
  // The photo on the card now.
  current: string | null;
  // A picked photo being framed: the editor shows instead of the current one.
  source: string | null;
  pending: boolean;
  error: string | null;
  onFile: (file: File | undefined) => void;
  onSave: (file: File) => Promise<void>;
  // Throws a user-facing message on failure.
  onRemove: () => Promise<void>;
  onClose: () => void;
}

// The photo as it is, with «replace» and «remove», or the editor for a new one.
const AvatarDialog: FC<IAvatarDialogProps> = ({ open, current, source, pending, error, onFile, onSave, onRemove, onClose }) => {
  // Its own input: the card's one sits under the modal, where it's inert.
  const inputRef = useRef<HTMLInputElement>(null);
  const pick = () => inputRef.current?.click();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Lets the same file be picked again after an error.
    event.target.value = "";
    onFile(file);
  };

  return (
    <Dialog open={open} title={source ? "Новое фото" : "Фото профиля"} confirmDiscard={false} onClose={onClose}>
      <input ref={inputRef} type="file" accept={IMAGE_ACCEPT} hidden onChange={handleChange} />
      {source ? (
        // Keyed: another photo starts from a clean frame.
        <AvatarEditor key={source} src={source} pending={pending} error={error} onPickAnother={pick} onSave={onSave} />
      ) : (
        current && (
          <div className={scss.current}>
            <Image src={current} alt="Текущее фото профиля" width={200} height={200} unoptimized className={scss.photo} />
            <p className={form.hint}>Без фото на карточке останутся инициалы.</p>
            {error && (
              <p role="alert" className={form.error}>
                {error}
              </p>
            )}
            <div className={scss.actions}>
              <ConfirmButton label="Удалить фото" confirmLabel="Да, удалить" onConfirm={onRemove} />
              <button type="button" className={form.button} onClick={pick}>
                Загрузить новое
              </button>
            </div>
          </div>
        )
      )}
    </Dialog>
  );
};

export default AvatarDialog;
