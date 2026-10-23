"use client";

import { type ChangeEvent, type FC, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toFormFailure } from "@/src/api/errors";
import { getMeReadQueryKey, useMeRead } from "@/src/api/generated/endpoints/me/me";
import { removeResumeFile, uploadResumeFile } from "@/src/api/resume";
import { mediaUrl } from "@/src/lib/media";
import { fileName } from "@/src/lib/resume-format";
import { RESUME_ACCEPT, resumeFileError } from "@/src/lib/validation/resume";
import ConfirmButton from "@/src/ui/ConfirmButton";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import { PlusIcon, ResumeIcon } from "@/src/ui/icons";
import scss from "./ResumeItems.module.scss";

interface IResumeFilePickerProps {
  resume: string | null;
}

const ResumeFilePicker: FC<IResumeFilePickerProps> = ({ resume }) => {
  const queryClient = useQueryClient();
  const upload = useMutation({ mutationFn: uploadResumeFile });
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const href = mediaUrl(resume);
  const pick = () => inputRef.current?.click();

  // Uploads right after the pick, like the avatar.
  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = resumeFileError(file);
    setError(problem);
    if (problem) return;
    try {
      queryClient.setQueryData(getMeReadQueryKey(), await upload.mutateAsync(file));
    } catch (failure) {
      const { message, fieldErrors } = toFormFailure(failure, ["resume"]);
      setError(fieldErrors.resume ?? message ?? null);
    }
  };

  const handleRemove = async () => {
    try {
      queryClient.setQueryData(getMeReadQueryKey(), await removeResumeFile());
    } catch (failure) {
      throw new Error(toFormFailure(failure, []).message);
    }
  };

  return (
    <div className={form.stack}>
      {href ? (
        <div className={scss.file}>
          <span className={scss.fileIcon} aria-hidden="true">
            <ResumeIcon />
          </span>
          <a href={href} target="_blank" rel="noreferrer" className={scss.fileName}>
            {fileName(href)}
          </a>
          <div className={scss.fileActions}>
            <button type="button" className={form.smallButton} disabled={upload.isPending} aria-busy={upload.isPending} onClick={pick}>
              {upload.isPending ? "Загружаем…" : "Заменить"}
            </button>
            <ConfirmButton label="Удалить" confirmLabel="Да, удалить" onConfirm={handleRemove} />
          </div>
        </div>
      ) : (
        <button type="button" className={form.addRow} disabled={upload.isPending} aria-busy={upload.isPending} onClick={pick}>
          <PlusIcon />
          {upload.isPending ? "Загружаем…" : "Прикрепить PDF или Word, до 5 МБ"}
        </button>
      )}
      <input ref={inputRef} type="file" accept={RESUME_ACCEPT} hidden onChange={handleChange} />
      {error && (
        <p role="alert" className={form.error}>
          {error}
        </p>
      )}
    </div>
  );
};

const ResumeFile: FC = () => {
  const me = useMeRead();
  if (me.isPending) return <FormSkeleton rows={1} />;
  if (me.isError) return <LoadError onRetry={() => void me.refetch()} />;
  return <ResumeFilePicker resume={me.data.resume ?? null} />;
};

export default ResumeFile;
