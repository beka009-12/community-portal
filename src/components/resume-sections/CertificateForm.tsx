"use client";

import type { FC } from "react";
import Image from "next/image";
import { saveCertificate } from "@/src/api/resume";
import type { Certificate } from "@/src/api/generated/models";
import { mediaUrl } from "@/src/lib/media";
import { IMAGE_ACCEPT } from "@/src/lib/validation/form";
import { CERTIFICATE_FIELDS, parseCertificate, type CertificateValues } from "@/src/lib/validation/resume";
import Field from "@/src/ui/form/Field";
import FormActions from "@/src/ui/form/FormActions";
import { useDialogForm } from "@/src/ui/form/use-dialog-form";
import scss from "@/src/ui/form/form.module.scss";
import items from "./ResumeItems.module.scss";

interface ICertificateFormProps {
  row: Certificate | null;
  onDone: () => void;
}

const CertificateForm: FC<ICertificateFormProps> = ({ row, onDone }) => {
  const { ref, handleSubmit, pending, errors, message, id, control } = useDialogForm({
    fields: CERTIFICATE_FIELDS,
    parse: (formData) => parseCertificate(formData, row === null),
    save: (data: CertificateValues) => saveCertificate(row?.id, data),
    onDone,
  });
  const currentImage = mediaUrl(row?.image);

  return (
    <form ref={ref} className={scss.grid} onSubmit={handleSubmit} noValidate>
      <Field label="Название" htmlFor={id("title")} required error={errors.title} full>
        <input {...control("title")} placeholder="AWS Certified Developer" defaultValue={row?.title} />
      </Field>
      <Field label="Кем выдан" htmlFor={id("organization")} required error={errors.organization}>
        <input {...control("organization")} defaultValue={row?.organization} />
      </Field>
      <Field label="Дата выдачи" htmlFor={id("issue_date")} required error={errors.issue_date}>
        <input {...control("issue_date")} type="date" defaultValue={row?.issue_date} />
      </Field>
      <Field
        label="Фото сертификата"
        htmlFor={id("image")}
        required={row === null}
        error={errors.image}
        hint={row ? "JPG, PNG или WebP, до 5 МБ. Без нового файла останется прежнее фото." : "JPG, PNG или WebP, до 5 МБ"}
        full
      >
        <div className={items.fileField}>
          {currentImage && (
            <a href={currentImage} target="_blank" rel="noreferrer" className={items.currentImage} aria-label="Открыть текущее фото">
              <Image src={currentImage} alt="" width={64} height={48} unoptimized />
            </a>
          )}
          <input {...control("image")} type="file" accept={IMAGE_ACCEPT} />
        </div>
      </Field>
      <Field label="Описание" htmlFor={id("description")} error={errors.description} full>
        <textarea {...control("description")} rows={3} defaultValue={row?.description} />
      </Field>
      <FormActions submitLabel={row ? "Сохранить" : "Добавить"} pending={pending} error={message} />
    </form>
  );
};

export default CertificateForm;
