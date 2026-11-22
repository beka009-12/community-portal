"use client";

import { type ChangeEvent, type FC, useEffect, useRef, useState } from "react";
import { IMAGE_ACCEPT } from "@/src/lib/validation/form";
import { CrossIcon, TrashIcon, UndoIcon, UploadIcon } from "@/src/ui/icons";
import scss from "./ImageField.module.scss";
import form from "./form.module.scss";

interface IImageFieldProps {
  // From useDialogForm's control(): the form reads the file from this input.
  control: { id: string; name: string; "aria-invalid": boolean; "aria-describedby"?: string };
  label: string;
  hint?: string;
  error?: string;
  // The saved picture, if any.
  current: string | null;
  // In the tile when there's no picture: what the card shows without one.
  fallback: string;
  // "логотип": the upload button and the status name what they act on.
  noun: string;
  // Removing waits for the save, like every other change in the form; the
  // form owns the flag because its save sends it. Without these, no removing.
  removed?: boolean;
  onRemovedChange?: (removed: boolean) => void;
}

// A picture field across the top of a form: the tile shows it as the card
// will after the save (the saved one, the picked file, or the fallback once
// removing is marked), the buttons beside it. Every step has its way back:
// «Отменить» drops the pick, «Вернуть» the removing.
const ImageField: FC<IImageFieldProps> = ({
  control,
  label,
  hint,
  error,
  current,
  fallback,
  noun,
  removed = false,
  onRemovedChange,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<{ url: string; name: string } | null>(null);
  const labelId = `${control.id}-label`;

  useEffect(() => {
    if (!picked) return;
    return () => URL.revokeObjectURL(picked.url);
  }, [picked]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setPicked(file ? { url: URL.createObjectURL(file), name: file.name } : null);
    if (file) onRemovedChange?.(false);
  };

  const dropPick = () => {
    if (inputRef.current) inputRef.current.value = "";
    setPicked(null);
  };

  const shown = picked?.url ?? (removed ? null : current);
  const status = picked ? `Новый ${noun}: ${picked.name}` : removed ? `${capitalize(noun)} удалится, когда вы сохраните` : null;
  const quiet = `${form.smallButton} ${form.smallText}`;

  return (
    <div
      className={`${scss.ImageField} ${form.full}`}
      role="group"
      aria-labelledby={labelId}
      aria-describedby={control["aria-describedby"]}
    >
      <span className={scss.tile} data-empty={!shown} aria-hidden="true">
        {/* A blob: URL or our /media proxy, contained in a fixed tile: nothing for next/image to do. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {shown ? <img src={shown} alt="" /> : fallback}
      </span>

      <div className={scss.body}>
        <span id={labelId} className={scss.label}>
          {label}
        </span>
        {(status ?? hint) && <p className={status ? scss.status : form.hint}>{status ?? hint}</p>}
        <div className={scss.actions}>
          <button type="button" className={form.smallButton} onClick={() => inputRef.current?.click()}>
            <UploadIcon />
            {current || picked ? "Заменить" : `Загрузить ${noun}`}
          </button>
          {picked ? (
            <button type="button" className={quiet} onClick={dropPick}>
              <CrossIcon />
              Отменить
            </button>
          ) : (
            current &&
            onRemovedChange &&
            (removed ? (
              <button type="button" className={quiet} onClick={() => onRemovedChange(false)}>
                <UndoIcon />
                Вернуть
              </button>
            ) : (
              <button type="button" className={`${form.smallButton} ${form.smallDanger}`} onClick={() => onRemovedChange(true)}>
                <TrashIcon />
                Удалить
              </button>
            ))
          )}
        </div>
        {error && (
          <p id={`${control.id}-error`} className={form.error}>
            {error}
          </p>
        )}
      </div>

      <input {...control} ref={inputRef} type="file" accept={IMAGE_ACCEPT} hidden onChange={handleChange} />
    </div>
  );
};

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

export default ImageField;
