"use client";

import { type FC, useState } from "react";
import { useRouter } from "next/navigation";
import ProjectForm from "@/src/components/projects-sections/ProjectForm";
import Dialog from "@/src/ui/Dialog";
import form from "@/src/ui/form/form.module.scss";
import { PlusIcon } from "@/src/ui/icons";

// The projects page's main action, in its header.
const ProjectCreate: FC = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className={form.button} onClick={() => setOpen(true)}>
        <PlusIcon />
        Новый проект
      </button>
      <Dialog open={open} title="Новый проект" onClose={() => setOpen(false)}>
        <ProjectForm
          withTeam
          onDone={(id) => {
            setOpen(false);
            // Straight to the new project: the roster is filled in there.
            if (id !== undefined) router.push(`/admin/projects/${id}`);
          }}
        />
      </Dialog>
    </>
  );
};

export default ProjectCreate;
