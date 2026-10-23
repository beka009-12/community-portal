import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import ProjectAdminView from "@/src/components/admin/projects/ProjectAdminView";
import { parseId } from "@/src/lib/membership";
import { FormSkeleton } from "@/src/ui/form/LoadState";

export const metadata: Metadata = {
  title: "Проект — Motion Community",
};

type Props = PageProps<"/admin/projects/[id]">;

// The id is URL data: read it inside the page's own <Suspense>, so the
// shell stays shared by every projects link and navigation stays instant.
const page = ({ params }: Props) => (
  <Suspense fallback={<FormSkeleton rows={4} />}>
    <Project params={params} />
  </Suspense>
);

async function Project({ params }: Pick<Props, "params">) {
  const id = parseId((await params).id);
  if (id === null) notFound();
  return <ProjectAdminView id={id} />;
}

export default page;
