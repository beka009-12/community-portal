"use client";

import type { FC } from "react";
import { useMeCertificatesDelete } from "@/src/api/generated/endpoints/me/me";
import type { Certificate } from "@/src/api/generated/models";
import { mediaUrl } from "@/src/lib/media";
import { formatDay, newestFirst } from "@/src/lib/resume-format";
import CertificateForm from "./CertificateForm";
import { Tiles } from "./ResumeItems";
import ResumeSection from "./ResumeSection";

const CertificateSection: FC = () => {
  const remove = useMeCertificatesDelete();

  return (
    <ResumeSection<Certificate>
      title="Сертификаты"
      description="Курсы и сертификации с фото документа."
      dialogTitles={{ create: "Новый сертификат", edit: "Сертификат" }}
      rows={(me) => newestFirst(me.certificates ?? [], (row) => row.issue_date)}
      renderItems={(rows, { edit, add }) => (
        <Tiles
          tiles={rows.map((row) => ({
            key: row.id ?? row.title,
            image: mediaUrl(row.image),
            title: row.title,
            details: [row.organization, formatDay(row.issue_date)],
            onEdit: () => edit(row),
          }))}
          addLabel="Добавить сертификат"
          onAdd={add}
        />
      )}
      renderForm={(row, onDone) => <CertificateForm row={row} onDone={onDone} />}
      remove={(id) => remove.mutateAsync({ id })}
    />
  );
};

export default CertificateSection;
