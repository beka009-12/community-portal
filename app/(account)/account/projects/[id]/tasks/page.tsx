import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import TaskBoard from "@/src/components/tasks-sections/TaskBoard";
import { parseId } from "@/src/lib/membership";
import { FormSkeleton } from "@/src/ui/form/LoadState";

export const metadata: Metadata = {
  title: "Доска задач — Motion Community",
};

type Props = PageProps<"/account/projects/[id]/tasks">;

// The id and the filters are URL data: read inside the page's own <Suspense>.
const page = ({ params }: Props) => (
  <Suspense fallback={<FormSkeleton rows={6} />}>
    <Board params={params} />
  </Suspense>
);

async function Board({ params }: Pick<Props, "params">) {
  const id = parseId((await params).id);
  if (id === null) notFound();
  return <TaskBoard projectId={id} />;
}

export default page;
