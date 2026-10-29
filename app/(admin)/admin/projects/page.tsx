import type { Metadata } from "next";
import { Suspense } from "react";
import PortalHeader from "@/src/components/portal/PortalHeader";
import ProjectCreate from "@/src/components/admin/projects/ProjectCreate";
import ProjectsAdmin from "@/src/components/admin/projects/ProjectsAdmin";
import { ProjectsSkeleton } from "@/src/components/membership/MineSkeleton";

export const metadata: Metadata = {
  title: "Проекты — Motion Community",
};

// The filters are in the URL: read inside <Suspense>, so the header and
// the shell don't wait for them.
const page = () => {
  return (
    <>
      <PortalHeader area="admin" title="Проекты" action={<ProjectCreate />} />
      <Suspense fallback={<ProjectsSkeleton />}>
        <ProjectsAdmin />
      </Suspense>
    </>
  );
};
export default page;
