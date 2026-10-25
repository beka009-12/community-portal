import type { FC } from "react";
import Link from "next/link";
import { boardHref } from "@/src/lib/tasks";
import form from "@/src/ui/form/form.module.scss";
import { TasksIcon } from "@/src/ui/icons";

interface IBoardLinkProps {
  projectId: number;
}

// The project page's main action, in its header.
const BoardLink: FC<IBoardLinkProps> = ({ projectId }) => (
  <Link href={boardHref(projectId)} className={form.button}>
    <TasksIcon />
    Доска задач
  </Link>
);

export default BoardLink;
