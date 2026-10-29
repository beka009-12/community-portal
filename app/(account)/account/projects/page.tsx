import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import PortalHeader from "@/src/components/portal/PortalHeader";
import MyProjects from "@/src/components/projects-sections/MyProjects";
import { getMe } from "@/src/server/api/me";
import { ProjectsSkeleton } from "@/src/components/membership/MineSkeleton";

export const metadata: Metadata = {
  title: "Мои проекты — Motion Community",
};

const page = () => (
  <Suspense fallback={<ProjectsSkeleton header />}>
    <Projects />
  </Suspense>
);

// A member of one project gets its page right away. The header waits with
// the list, so it doesn't flash on the way there.
async function Projects() {
  // The member's own list: nothing here is prerendered.
  await connection();
  const projects = (await getMe())?.projects ?? [];
  if (projects.length === 1) redirect(`/account/projects/${projects[0].id}`);
  return (
    <>
      <PortalHeader area="account" title="Мои проекты" />
      <MyProjects />
    </>
  );
}

export default page;
