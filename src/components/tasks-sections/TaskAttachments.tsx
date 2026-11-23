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
import {
  ATTACHMENT_ACCEPT,
  attachmentError,
  IMAGE_ACCEPT,
  isImageName,
  withoutExtension,
} from "@/src/lib/validation/task";
import ConfirmButton from "@/src/ui/ConfirmButton";
import Dialog from "@/src/ui/Dialog";
import form from "@/src/ui/form/form.module.scss";
import { PhotoIcon, ResumeIcon } from "@/src/ui/icons";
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

interface IPhotoProps {
  href: string;
  name: string;
  title: string;
  onRefresh: () => Promise<unknown>;
}

// The photo itself, mounted while the viewer is open.
const Photo: FC<IPhotoProps> = ({ href, name, title, onRefresh }) => {
  const [retried, setRetried] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <>
      {failed ? (
        <p role="alert" className={form.error}>
          Не удалось открыть фото.
        </p>
      ) : (
        <Image
          src={href}
          alt={title}
          width={1600}
          height={1200}
          unoptimized
          className={scss.photo}
          // An expired link: one refetch, then give up.
          onError={() => {
            if (retried) {
              setFailed(true);
              return;
            }
            setRetried(true);
            void onRefresh();
          }}
        />
      )}
      <a href={href} download={name} className={`${form.smallButton} ${scss.download}`}>
        Скачать
      </a>
    </>
  );
};

interface IAttachmentRowProps extends Omit<ITaskAttachmentsProps, "attachments"> {
  attachment: TaskAttachment & { id: number };
}

const AttachmentRow: FC<IAttachmentRowProps> = ({ projectId, taskId, attachment, access, fetchedAt, onRefresh }) => {
  const remove = useProjectsTasksAttachmentsDelete();
  const [retried, setRetried] = useState(false);
  const [viewing, setViewing] = useState(false);
  const href = mediaUrl(attachment.file);
  const name = attachment.name ?? "Файл";
  const photo = href !== null && href !== undefined && isImageName(name);
  const title = photo ? withoutExtension(name) : name;
  // The author of the file, the lead or the admin (API.md).
  const canRemove = canDeleteTask(access) || (access.meId !== undefined && attachment.author?.id === access.meId);
  const stale = () => Date.now() - fetchedAt >= LINK_TTL_MS;

  // A link from a card left open too long has expired (403): fetch fresh
  // ones first and download from the new link.
  const handleOpen = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (!stale()) return;
    event.preventDefault();
    const fresh = (await onRefresh())?.attachments?.find((item) => item.id === attachment.id);
    const freshHref = mediaUrl(fresh?.file);
    if (freshHref) window.location.assign(freshHref);
  };

  // A photo opens right on the page, with a fresh link if need be.
  const handleView = async () => {
    if (stale()) await onRefresh();
    setViewing(true);
  };

  return (
    <li className={items.file}>
      {photo && !retried ? (
        // The mouse's way in; the keyboard's is the name beside it.
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          className={`${scss.thumb} ${scss.thumbButton}`}
          onClick={() => void handleView()}
        >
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
        </button>
      ) : (
        <span className={items.fileIcon} aria-hidden="true">
          {photo ? <PhotoIcon /> : <ResumeIcon />}
        </span>
      )}
      <span className={scss.fileText}>
        {photo ? (
          <button type="button" className={`${items.fileName} ${scss.fileButton}`} onClick={() => void handleView()}>
            {title}
          </button>
        ) : href ? (
          <a href={href} download={name} className={items.fileName} onClick={(event) => void handleOpen(event)}>
            {name}
          </a>
        ) : (
          <span className={items.fileName}>{title}</span>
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
            title="Удалить вложение?"
            description={`«${title}» пропадёт из задачи. Восстановить нельзя.`}
            confirmLabel="Удалить вложение"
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
      {photo && (
        <Dialog open={viewing} title={title} size="lg" confirmDiscard={false} onClose={() => setViewing(false)}>
          <Photo href={href} name={name} title={title} onRefresh={onRefresh} />
        </Dialog>
      )}
    </li>
  );
};

type Kind = "photo" | "file";

// Any member of the project adds files; they show up in the card.
const TaskAttachments: FC<ITaskAttachmentsProps> = (props) => {
  const { projectId, taskId, attachments, onRefresh } = props;
  const upload = useProjectsTasksAttachmentsCreate();
  const [error, setError] = useState<string | null>(null);
  const [kind, setKind] = useState<Kind>("file");
  const photoRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const pick = (next: Kind) => {
    setKind(next);
    (next === "photo" ? photoRef : fileRef).current?.click();
  };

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

  const label = (of: Kind, text: string) => (upload.isPending && kind === of ? "Загружаем…" : text);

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
      <div className={scss.attach}>
        <button
          type="button"
          className={form.addRow}
          disabled={upload.isPending}
          aria-busy={upload.isPending && kind === "photo"}
          onClick={() => pick("photo")}
        >
          <PhotoIcon />
          {label("photo", "Фото")}
        </button>
        <button
          type="button"
          className={form.addRow}
          disabled={upload.isPending}
          aria-busy={upload.isPending && kind === "file"}
          onClick={() => pick("file")}
        >
          <ResumeIcon />
          {label("file", "Файл")}
        </button>
      </div>
      <input ref={photoRef} type="file" accept={IMAGE_ACCEPT} hidden onChange={(event) => void handleChange(event)} />
      <input ref={fileRef} type="file" accept={ATTACHMENT_ACCEPT} hidden onChange={(event) => void handleChange(event)} />
      {error && (
        <p role="alert" className={form.error}>
          {error}
        </p>
      )}
    </div>
  );
};

export default TaskAttachments;
