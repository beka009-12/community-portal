"use client";

import { type ChangeEvent, type FC, type MouseEvent, useRef, useState } from "react";
import Image from "next/image";
import { toError, toFormFailure } from "@/src/api/errors";
import {
  useProjectsTasksAttachmentsCreate,
  useProjectsTasksAttachmentsDelete,
} from "@/src/api/generated/endpoints/tasks/tasks";
import type { TaskAttachment, TaskDetail } from "@/src/api/generated/models";
import items from "@/src/components/resume-sections/ResumeItems.module.scss";
import { mediaUrl } from "@/src/lib/media";
import { displayName } from "@/src/lib/people";
import { canDeleteTask, formatDateTime, type ITaskAccess } from "@/src/lib/tasks";
import { ATTACHMENT_ACCEPT, attachmentError, isImageName } from "@/src/lib/validation/task";
import ConfirmButton from "@/src/ui/ConfirmButton";
import form from "@/src/ui/form/form.module.scss";
import { PlusIcon, ResumeIcon } from "@/src/ui/icons";
import scss from "./Tasks.module.scss";

// Signed links live an hour (API.md); the card is refetched a bit sooner.
export const LINK_TTL_MS = 50 * 60 * 1000;

interface ITaskAttachmentsProps {
  projectId: number;
  taskId: number;
  attachments: readonly TaskAttachment[];
  access: ITaskAccess;
  // When the card (and so its links) was fetched.
  fetchedAt: number;
  // Refetches the card: new links come with it.
  onRefresh: () => Promise<TaskDetail | undefined>;
}

interface IAttachmentRowProps extends Omit<ITaskAttachmentsProps, "attachments"> {
  attachment: TaskAttachment & { id: number };
}

const AttachmentRow: FC<IAttachmentRowProps> = ({ projectId, taskId, attachment, access, fetchedAt, onRefresh }) => {
  const remove = useProjectsTasksAttachmentsDelete();
  const [retried, setRetried] = useState(false);
  const href = mediaUrl(attachment.file);
  const name = attachment.name ?? "Файл";
  // The author of the file, the lead or the admin (API.md).
  const canRemove = canDeleteTask(access) || (access.meId !== undefined && attachment.author?.id === access.meId);

  // A link from a card left open too long has expired (403): fetch fresh
  // ones first and download from the new link.
  const handleOpen = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (Date.now() - fetchedAt < LINK_TTL_MS) return;
    event.preventDefault();
    const fresh = (await onRefresh())?.attachments?.find((item) => item.id === attachment.id);
    const freshHref = mediaUrl(fresh?.file);
    if (freshHref) window.location.assign(freshHref);
  };

  return (
    <li className={items.file}>
      {href && isImageName(name) && !retried ? (
        <span className={scss.thumb}>
          <Image
            src={href}
            alt=""
            width={44}
            height={44}
            unoptimized
            // An expired link: one refetch, then the plain icon.
            onError={() => {
              setRetried(true);
              void onRefresh();
            }}
          />
        </span>
      ) : (
        <span className={items.fileIcon} aria-hidden="true">
          <ResumeIcon />
        </span>
      )}
      <span className={scss.fileText}>
        {href ? (
          <a href={href} download={name} className={items.fileName} onClick={(event) => void handleOpen(event)}>
            {name}
          </a>
        ) : (
          <span className={items.fileName}>{name}</span>
        )}
        <span className={scss.cardMeta}>
          {[attachment.author ? displayName(attachment.author) : "", formatDateTime(attachment.created_at)]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </span>
      {canRemove && (
        <div className={items.fileActions}>
          <ConfirmButton
            label="Удалить"
            confirmLabel="Да, удалить"
            onConfirm={async () => {
              try {
                await remove.mutateAsync({ projectId: String(projectId), taskId: String(taskId), id: String(attachment.id) });
              } catch (failure) {
                throw toError(failure);
              }
              await onRefresh();
            }}
          />
        </div>
      )}
    </li>
  );
};

// Any member of the project adds files; they show up in the card.
const TaskAttachments: FC<ITaskAttachmentsProps> = (props) => {
  const { projectId, taskId, attachments, onRefresh } = props;
  const upload = useProjectsTasksAttachmentsCreate();
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Uploads right after the pick, like the résumé file.
  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = attachmentError(file);
    setError(problem);
    if (problem) return;
    try {
      await upload.mutateAsync({ projectId: String(projectId), taskId: String(taskId), data: { file } });
      await onRefresh();
    } catch (failure) {
      const { message, fieldErrors } = toFormFailure(failure, ["file"]);
      setError(fieldErrors.file ?? message ?? null);
    }
  };

  return (
    <div className={form.stack}>
      {attachments.length > 0 && (
        <ul className={scss.files}>
          {attachments.map((attachment) =>
            attachment.id === undefined ? null : (
              <AttachmentRow key={attachment.id} {...props} attachment={{ ...attachment, id: attachment.id }} />
            ),
          )}
        </ul>
      )}
      <button
        type="button"
        className={form.addRow}
        disabled={upload.isPending}
        aria-busy={upload.isPending}
        onClick={() => inputRef.current?.click()}
      >
        <PlusIcon />
        {upload.isPending ? "Загружаем…" : "Прикрепить файл: картинка, PDF, Word, Excel, TXT или ZIP, до 5 МБ"}
      </button>
      <input ref={inputRef} type="file" accept={ATTACHMENT_ACCEPT} hidden onChange={(event) => void handleChange(event)} />
      {error && (
        <p role="alert" className={form.error}>
          {error}
        </p>
      )}
    </div>
  );
};

export default TaskAttachments;
