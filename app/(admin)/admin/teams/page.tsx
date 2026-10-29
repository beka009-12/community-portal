import type { Metadata } from "next";
import { Suspense } from "react";
import PortalHeader from "@/src/components/portal/PortalHeader";
import TeamCreate from "@/src/components/admin/teams/TeamCreate";
import TeamsAdmin from "@/src/components/admin/teams/TeamsAdmin";
import { FormSkeleton } from "@/src/ui/form/LoadState";

export const metadata: Metadata = {
  title: "Команды — Motion Community",
};

// The search is in the URL: read inside <Suspense>, so the header and the
// shell don't wait for it.
const page = () => {
  return (
    <>
      <PortalHeader area="admin" title="Команды" action={<TeamCreate />} />
      <Suspense fallback={<FormSkeleton rows={6} />}>
        <TeamsAdmin />
      </Suspense>
    </>
  );
};
export default page;
