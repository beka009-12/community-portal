"use client";

import { type FC, type FormEvent, useId, useState } from "react";
import { toError, toFormFailure, type FormFailure } from "@/src/api/errors";
import {
  useProjectsTasksCommentsCreate,
  useProjectsTasksCommentsDelete,
  useProjectsTasksCommentsPartialUpdate,
} from "@/src/api/generated/endpoints/tasks/tasks";
import type { TaskComment } from "@/src/api/generated/models";
import { displayName } from "@/src/lib/people";
import { canDeleteTask, formatDateTime, type ITaskAccess } from "@/src/lib/tasks";
import { COMMENT_MAX, parseComment } from "@/src/lib/validation/task";
import ConfirmButton from "@/src/ui/ConfirmButton";
import Field from "@/src/ui/form/Field";
import FormActions from "@/src/ui/form/FormActions";
import form from "@/src/ui/form/form.module.scss";
import scss from "./Tasks.module.scss";

const NO_ERRORS: FormFailure = { fieldErrors: {} };

interface ICommentFormProps {
  label: string;
  submitLabel: string;
  defaultText?: string;
  onSubmit: (text: string) => Promise<unknown>;
  onCancel?: () => void;
}

const CommentForm: FC<ICommentFormProps> = ({ label, submitLabel, defaultText, onSubmit, onCancel }) => {
  const uid = useId();
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<FormFailure>(NO_ERRORS);
  const error = pending ? undefined : failure.fieldErrors.text;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const target = event.currentTarget;
    const parsed = parseComment(new FormData(target));
    if (!parsed.success) {
      setFailure({ fieldErrors: parsed.fieldErrors });
      return;
    }
    setFailure(NO_ERRORS);
    setPending(true);
    try {
      await onSubmit(parsed.data.text);
      target.reset();
    } catch (problem) {
      setFailure(toFormFailure(problem, ["text"]));
    } finally {
      setPending(false);
    }
  };

  return (
    <form className={form.stack} onSubmit={(event) => void handleSubmit(event)} noValidate>
      <Field label={label} htmlFor={`${uid}-text`} error={error} hint="Упомянуть участника: @логин">
        <textarea
          id={`${uid}-text`}
          name="text"
          rows={3}
          maxLength={COMMENT_MAX}
          defaultValue={defaultText}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${uid}-text-error` : undefined}
          autoFocus={Boolean(onCancel)}
        />
      </Field>
      <FormActions submitLabel={submitLabel} pending={pending} error={pending ? undefined : failure.message} onCancel={onCancel} align="start" />
    </form>
  );
};

interface ICommentProps {
  projectId: number;
  taskId: number;
  comment: TaskComment & { id: number };
  access: ITaskAccess;
  onChange: () => Promise<unknown>;
}

const Comment: FC<ICommentProps> = ({ projectId, taskId, comment, access, onChange }) => {
  const update = useProjectsTasksCommentsPartialUpdate();
  const remove = useProjectsTasksCommentsDelete();
  const [editing, setEditing] = useState(false);
  const ids = { projectId: String(projectId), taskId: String(taskId), id: String(comment.id) };
  // API.md: only the author edits; the author, the lead or the admin delete.
  const mine = access.meId !== undefined && comment.author?.id === access.meId;
  const canRemove = mine || canDeleteTask(access);

  return (
    <li className={scss.comment}>
      <div className={scss.commentHead}>
        <p className={scss.cardMeta}>
          <b className={scss.commentAuthor}>{comment.author ? displayName(comment.author) || "Без имени" : "Удалённый аккаунт"}</b>
          {" · "}
          {formatDateTime(comment.created_at)}
        </p>
        {!editing && (mine || canRemove) && (
          <div className={form.confirm}>
            {mine && (
              <button type="button" className={`${form.smallButton} ${form.smallText}`} onClick={() => setEditing(true)}>
                Изменить
              </button>
            )}
            {canRemove && (
              <ConfirmButton
                label="Удалить"
                title="Удалить комментарий?"
                description="Его больше никто не увидит. Восстановить нельзя."
                confirmLabel="Удалить комментарий"
                onConfirm={async () => {
                  try {
                    await remove.mutateAsync(ids);
                  } catch (failure) {
                    throw toError(failure);
                  }
                  await onChange();
                }}
              />
            )}
          </div>
        )}
      </div>
      {editing ? (
        <CommentForm
          label="Комментарий"
          submitLabel="Сохранить"
          defaultText={comment.text}
          onSubmit={async (text) => {
            await update.mutateAsync({ ...ids, data: { text } });
            await onChange();
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <p className={scss.commentText}>{comment.text}</p>
      )}
    </li>
  );
};

interface ITaskCommentsProps {
  projectId: number;
  taskId: number;
  comments: readonly TaskComment[];
  access: ITaskAccess;
  // Refetches the card: comments come with it (API.md has no list of their own).
  onChange: () => Promise<unknown>;
}

const TaskComments: FC<ITaskCommentsProps> = ({ projectId, taskId, comments, access, onChange }) => {
  const create = useProjectsTasksCommentsCreate();

  return (
    <div className={form.stack}>
      {comments.length > 0 ? (
        <ul className={scss.comments}>
          {comments.map((comment) =>
            comment.id === undefined ? null : (
              <Comment
                key={comment.id}
                projectId={projectId}
                taskId={taskId}
                comment={{ ...comment, id: comment.id }}
                access={access}
                onChange={onChange}
              />
            ),
          )}
        </ul>
      ) : (
        <p className={scss.empty}>Комментариев пока нет.</p>
      )}
      <CommentForm
        label="Новый комментарий"
        submitLabel="Отправить"
        onSubmit={async (text) => {
          await create.mutateAsync({ projectId: String(projectId), taskId: String(taskId), data: { text } });
          await onChange();
        }}
      />
    </div>
  );
};

export default TaskComments;
