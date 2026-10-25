import type { Metadata } from "next";
import { Suspense } from "react";
import ProjectCreate from "@/src/components/admin/projects/ProjectCreate";
import ProjectsAdmin from "@/src/components/admin/projects/ProjectsAdmin";
import PageHeader from "@/src/components/dashboard/PageHeader";
import { FormSkeleton } from "@/src/ui/form/LoadState";

export const metadata: Metadata = {
  title: "Проекты — Motion Community",
};

// The filters are in the URL: read inside <Suspense>, so the header and
// the shell don't wait for them.
const page = () => {
  return (
    <>
      <PageHeader
        title="Проекты"
        description="Проекты сообщества: статусы, категории, команды и участники."
        action={<ProjectCreate />}
      />
      <Suspense fallback={<FormSkeleton rows={6} />}>
        <ProjectsAdmin />
      </Suspense>
    </>
  );
};
export default page;
