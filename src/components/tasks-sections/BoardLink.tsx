import type { FC } from "react";
import Link from "next/link";
import { boardHref } from "@/src/lib/tasks";
import form from "@/src/ui/form/form.module.scss";
import { TasksIcon } from "@/src/ui/icons";

interface IBoardLinkProps {
  projectId: number;
}

const BoardLink: FC<IBoardLinkProps> = ({ projectId }) => (
  <Link href={boardHref(projectId)} className={`${form.button} ${form.buttonGhost}`}>
    <TasksIcon />
    Открыть доску
  </Link>
);

export default BoardLink;
