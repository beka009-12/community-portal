"use client";

import type { FC } from "react";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useMeWorkDelete } from "@/src/api/generated/endpoints/me/me";
import type { WorkExperience } from "@/src/api/generated/models";
import { formatPeriod, newestFirst } from "@/src/lib/resume-format";
import { Timeline } from "./ResumeItems";
import ResumeSection from "./ResumeSection";
import WorkForm from "./WorkForm";

const WorkSection: FC = () => {
  const choices = useChoices();
  const remove = useMeWorkDelete();

  return (
    <ResumeSection<WorkExperience>
      title="Опыт работы"
      description="Начните с последнего места: клиенты читают сверху."
      dialogTitles={{ create: "Новое место работы", edit: "Место работы" }}
      rows={(me) => newestFirst(me.work ?? [], (row) => row.start_date)}
      renderItems={(rows, { edit, add }) => (
        <Timeline
          events={rows.map((row) => ({
            key: row.id ?? row.start_date,
            period: formatPeriod(row.start_date, row.end_date),
            current: !row.end_date,
            title: row.position,
            place: row.company,
            tag: choiceLabel(choices.data?.working_formats, row.working_format),
            text: row.achievements,
            onEdit: () => edit(row),
          }))}
          addLabel={rows.length > 0 ? "Добавить ещё место" : "Добавить место работы"}
          onAdd={add}
        />
      )}
      renderForm={(row, onDone) => <WorkForm row={row} onDone={onDone} />}
      remove={(id) => remove.mutateAsync({ id })}
    />
  );
};

export default WorkSection;
