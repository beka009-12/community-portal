import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import TaskView from "@/src/components/tasks-sections/TaskView";
import { parseId } from "@/src/lib/membership";
import { FormSkeleton } from "@/src/ui/form/LoadState";

export const metadata: Metadata = {
  title: "Задача — Motion Community",
};

type Props = PageProps<"/account/projects/[id]/tasks/[taskId]">;

// The ids are URL data: read inside the page's own <Suspense>.
const page = ({ params }: Props) => (
  <Suspense fallback={<FormSkeleton rows={6} />}>
    <Task params={params} />
  </Suspense>
);

async function Task({ params }: Pick<Props, "params">) {
  const { id, taskId } = await params;
  const projectId = parseId(id);
  const task = parseId(taskId);
  if (projectId === null || task === null) notFound();
  return <TaskView projectId={projectId} taskId={task} />;
}

export default page;
