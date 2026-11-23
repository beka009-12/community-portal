"use client";

import { type ChangeEvent, type FC, useRef } from "react";
import { IMAGE_ACCEPT } from "@/src/lib/validation/form";
import ConfirmButton from "@/src/ui/ConfirmButton";
import Dialog from "@/src/ui/Dialog";
import AvatarEditor from "./AvatarEditor";

interface IAvatarDialogProps {
  open: boolean;
  // The photo on the card now.
  current: string | null;
  // A picked photo: it takes the frame instead of the current one.
  source: string | null;
  pending: boolean;
  error: string | null;
  onFile: (file: File | undefined) => void;
  onSave: (file: File) => Promise<void>;
  // Throws a user-facing message on failure.
  onRemove: () => Promise<void>;
  onClose: () => void;
}

// One screen: the photo opens straight in the frame, so reframing the current
// one, picking another and removing it are all a step away.
const AvatarDialog: FC<IAvatarDialogProps> = ({ open, current, source, pending, error, onFile, onSave, onRemove, onClose }) => {
  // Its own input: the card's one sits under the modal, where it's inert.
  const inputRef = useRef<HTMLInputElement>(null);
  const pick = () => inputRef.current?.click();
  const photo = source ?? current;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Lets the same file be picked again after an error.
    event.target.value = "";
    onFile(file);
  };

  return (
    <Dialog open={open} title={source ? "Новое фото" : "Фото профиля"} size="sm" confirmDiscard={false} onClose={onClose}>
      <input ref={inputRef} type="file" accept={IMAGE_ACCEPT} hidden onChange={handleChange} />
      {photo && (
        // Keyed: another photo starts from a clean frame.
        <AvatarEditor
          key={photo}
          src={photo}
          fresh={Boolean(source)}
          remove={source ? undefined : <ConfirmButton
                label="Удалить фото"
                title="Удалить фото профиля?"
                description="Вместо фото будут инициалы, в кабинете и на витрине."
                confirmLabel="Удалить фото"
                size="regular"
                onConfirm={onRemove}
              />}
          pending={pending}
          error={error}
          onPickAnother={pick}
          onSave={onSave}
        />
      )}
    </Dialog>
  );
};

export default AvatarDialog;
