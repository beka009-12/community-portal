"use client";

import { type ChangeEvent, type DragEvent, type FC, type ReactNode, useRef, useState } from "react";
import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toFormFailure } from "@/src/api/errors";
import { getMeReadQueryKey, useMeRead } from "@/src/api/generated/endpoints/me/me";
import { removeResumeFile, uploadResumeFile } from "@/src/api/resume";
import { mediaUrl } from "@/src/lib/media";
import { openPdf } from "@/src/lib/pdf";
import { plural } from "@/src/lib/plural";
import { RESUME_ACCEPT, resumeFileError } from "@/src/lib/validation/resume";
import ConfirmButton from "@/src/ui/ConfirmButton";
import Dialog from "@/src/ui/Dialog";
import { LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import { ExpandIcon, ResumeIcon } from "@/src/ui/icons";
import PdfPage from "./PdfPage";
import scss from "./ResumeFile.module.scss";

const TITLE_ID = "resume-file-title";

const extension = (href: string) => /\.(\w+)$/.exec(href.split("?")[0])?.[1]?.toLowerCase() ?? "";

interface INoteProps {
  title: string;
  text: string;
  children?: ReactNode;
}

// A sheet with no page to show: nothing uploaded, a Word file, a broken PDF.
const Note: FC<INoteProps> = ({ title, text, children }) => (
  <span className={scss.note}>
    <span className={scss.noteIcon} aria-hidden="true">
      <ResumeIcon />
    </span>
    <span className={scss.noteTitle}>{title}</span>
    <span className={scss.noteText}>{text}</span>
    {children}
  </span>
);

interface IResumeFilePickerProps {
  resume: string | null;
}

const ResumeFilePicker: FC<IResumeFilePickerProps> = ({ resume }) => {
  const queryClient = useQueryClient();
  const upload = useMutation({ mutationFn: uploadResumeFile });
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [viewing, setViewing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const href = mediaUrl(resume);
  const type = href ? extension(href) : "";
  const pdfHref = type === "pdf" ? href : null;
  const pdf = useQuery({
    queryKey: ["resume-pdf", pdfHref],
    queryFn: pdfHref ? () => openPdf(pdfHref) : skipToken,
    staleTime: Infinity,
    structuralSharing: false,
    retry: 1,
  });
  const pages = pdf.data?.numPages ?? 0;
  const pick = () => inputRef.current?.click();

  // Uploads right after the pick or the drop, like the avatar.
  const send = async (file: File | undefined) => {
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

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    await send(file);
  };

  const handleRemove = async () => {
    try {
      queryClient.setQueryData(getMeReadQueryKey(), await removeResumeFile());
    } catch (failure) {
      throw new Error(toFormFailure(failure, []).message);
    }
  };

  // A file dragged from the desktop onto the sheet replaces what's there.
  const drop = {
    onDragOver: (event: DragEvent) => {
      if (!event.dataTransfer.types.includes("Files")) return;
      event.preventDefault();
      setDragging(true);
    },
    // Fires on the way into the sheet's own children too: only leaving counts.
    onDragLeave: (event: DragEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
    },
    onDrop: (event: DragEvent) => {
      event.preventDefault();
      setDragging(false);
      void send(event.dataTransfer.files[0]);
    },
  };

  const busy = upload.isPending ? "Загружаем…" : null;
  const meta = !href
    ? "PDF или Word, до 5 МБ"
    : pdfHref
      ? pages > 0
        ? `PDF, ${pages} ${plural(pages, "страница", "страницы", "страниц")}`
        : "PDF"
      : "Документ Word";

  let sheet: ReactNode;
  if (!href) {
    sheet = (
      <div className={`${scss.sheet} ${scss.blank}`}>
        <Note title="Загрузите резюме" text="Перетащите файл сюда или выберите его на компьютере.">
          <button type="button" className={form.button} disabled={upload.isPending} aria-busy={upload.isPending} onClick={pick}>
            {busy ?? "Выбрать файл"}
          </button>
        </Note>
      </div>
    );
  } else if (!pdfHref) {
    sheet = (
      <div className={`${scss.sheet} ${scss.blank}`}>
        <Note title="Документ Word" text="Предпросмотр есть только у PDF. Скачайте файл, чтобы проверить его." />
      </div>
    );
  } else if (pdf.isError) {
    sheet = (
      <div className={`${scss.sheet} ${scss.blank}`}>
        <Note title="Не получилось показать файл" text="Скачайте его, чтобы проверить, или загрузите заново.">
          <button type="button" className={form.smallButton} onClick={() => void pdf.refetch()}>
            Повторить
          </button>
        </Note>
      </div>
    );
  } else if (!pdf.data) {
    sheet = <div className={`${scss.sheet} ${scss.loading}`} aria-busy="true" aria-label="Загружаем резюме" />;
  } else {
    sheet = (
      <button
        type="button"
        className={scss.sheet}
        aria-label={`Открыть резюме во весь экран, ${meta}`}
        onClick={() => setViewing(true)}
      >
        <PdfPage doc={pdf.data} page={1} className={scss.page} />
        <span className={scss.open} aria-hidden="true">
          <ExpandIcon />
          Открыть
        </span>
      </button>
    );
  }

  return (
    <>
      <p className={scss.meta}>{meta}</p>
      {/* Pages behind the first one: a two-page résumé looks like two sheets. */}
      <div className={scss.stack} data-pages={Math.min(pages, 3) || undefined} data-dragging={dragging || undefined} {...drop}>
        {sheet}
        {dragging && (
          <span className={scss.dropHint} aria-hidden="true">
            {href ? "Отпустите, чтобы заменить файл" : "Отпустите, чтобы загрузить"}
          </span>
        )}
      </div>
      {href && (
        <div className={scss.toolbar}>
          <a href={href} download={`Резюме.${type}`} className={form.smallButton}>
            Скачать
          </a>
          <button type="button" className={form.smallButton} disabled={upload.isPending} aria-busy={upload.isPending} onClick={pick}>
            {busy ?? "Заменить"}
          </button>
          <ConfirmButton label="Удалить" confirmLabel="Да, удалить" onConfirm={handleRemove} />
        </div>
      )}
      <input ref={inputRef} type="file" accept={RESUME_ACCEPT} hidden onChange={handleChange} />
      {error && (
        <p role="alert" className={form.error}>
          {error}
        </p>
      )}
      <Dialog open={viewing} title="Резюме" size="lg" confirmDiscard={false} onClose={() => setViewing(false)}>
        {pdf.data && (
          <div className={scss.viewer}>
            {Array.from({ length: pages }, (_, index) => (
              <PdfPage key={index} doc={pdf.data} page={index + 1} className={scss.viewerPage} />
            ))}
          </div>
        )}
      </Dialog>
    </>
  );
};

// The file as paper on the desk: the first page itself, not a file name.
const ResumeFile: FC = () => {
  const me = useMeRead();

  return (
    <section className={scss.ResumeFile} aria-labelledby={TITLE_ID}>
      <h2 id={TITLE_ID} className={scss.title}>
        Файл резюме
      </h2>
      {me.isPending ? (
        <div className={scss.stack}>
          <div className={`${scss.sheet} ${scss.loading}`} aria-busy="true" aria-label="Загрузка" />
        </div>
      ) : me.isError ? (
        <LoadError onRetry={() => void me.refetch()} />
      ) : (
        <ResumeFilePicker resume={me.data.resume ?? null} />
      )}
    </section>
  );
};

export default ResumeFile;
