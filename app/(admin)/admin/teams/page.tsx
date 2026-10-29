import type { Metadata } from "next";
import { Suspense } from "react";
import PortalHeader from "@/src/components/portal/PortalHeader";
import TeamCreate from "@/src/components/admin/teams/TeamCreate";
import TeamsAdmin from "@/src/components/admin/teams/TeamsAdmin";
import { TeamTableSkeleton } from "@/src/components/admin/teams/TeamTable";

export const metadata: Metadata = {
  title: "Команды — Motion Community",
};

// The search is in the URL: read inside <Suspense>, so the header and the
// shell don't wait for it.
const page = () => {
  return (
    <>
      <PortalHeader area="admin" title="Команды" action={<TeamCreate />} />
      <Suspense fallback={<TeamTableSkeleton />}>
        <TeamsAdmin />
      </Suspense>
    </>
  );
};
export default page;
