"use client";

import { type FC, useState } from "react";
import { useRouter } from "next/navigation";
import Dialog from "@/src/ui/Dialog";
import form from "@/src/ui/form/form.module.scss";
import { PlusIcon } from "@/src/ui/icons";
import TeamForm from "./TeamForm";

// The teams page's main action, in its header.
const TeamCreate: FC = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className={form.button} onClick={() => setOpen(true)}>
        <PlusIcon />
        Новая команда
      </button>
      <Dialog open={open} title="Новая команда" onClose={() => setOpen(false)}>
        <TeamForm
          onDone={(id) => {
            setOpen(false);
            // Straight to its settings: the roster is filled in there.
            if (id !== undefined) router.push(`/admin/teams/${id}/settings`);
          }}
        />
      </Dialog>
    </>
  );
};

export default TeamCreate;
