import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import PortalHeader from "@/src/components/portal/PortalHeader";
import MyTeams from "@/src/components/teams-sections/MyTeams";
import { getMe } from "@/src/server/api/me";
import { TeamsSkeleton } from "@/src/components/membership/MineSkeleton";

export const metadata: Metadata = {
  title: "Мои команды — Motion Community",
};

const page = () => (
  <Suspense fallback={<TeamsSkeleton header />}>
    <Teams />
  </Suspense>
);

// A member of one team gets its page right away. The header waits with the
// list, so it doesn't flash on the way there.
async function Teams() {
  // The member's own list: nothing here is prerendered.
  await connection();
  const teams = (await getMe())?.teams ?? [];
  if (teams.length === 1) redirect(`/account/teams/${teams[0].id}`);
  return (
    <>
      <PortalHeader area="account" title="Мои команды" />
      <MyTeams />
    </>
  );
}

export default page;
