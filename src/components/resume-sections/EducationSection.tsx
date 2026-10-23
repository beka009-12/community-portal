"use client";

import type { FC } from "react";
import { useMeEducationDelete } from "@/src/api/generated/endpoints/me/me";
import type { Education } from "@/src/api/generated/models";
import { formatYears, newestFirst } from "@/src/lib/resume-format";
import EducationForm from "./EducationForm";
import { Timeline } from "./ResumeItems";
import ResumeSection from "./ResumeSection";

const EducationSection: FC = () => {
  const remove = useMeEducationDelete();

  return (
    <ResumeSection<Education>
      title="Образование"
      description="Вуз, колледж или курсы."
      dialogTitles={{ create: "Новое место учёбы", edit: "Образование" }}
      rows={(me) => newestFirst(me.education ?? [], (row) => row.start_year)}
      renderItems={(rows, { edit, add }) => (
        <Timeline
          events={rows.map((row) => ({
            key: row.id ?? row.start_year,
            period: formatYears(row.start_year, row.end_year, row.studying_now),
            current: Boolean(row.studying_now) || !row.end_year,
            title: row.specialization,
            place: row.institution,
            text: row.description,
            onEdit: () => edit(row),
          }))}
          addLabel={rows.length > 0 ? "Добавить ещё" : "Добавить образование"}
          onAdd={add}
        />
      )}
      renderForm={(row, onDone) => <EducationForm row={row} onDone={onDone} />}
      remove={(id) => remove.mutateAsync({ id })}
    />
  );
};

export default EducationSection;
