import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import TeamAdminView from "@/src/components/admin/teams/TeamAdminView";
import { parseId } from "@/src/lib/membership";
import { FormSkeleton } from "@/src/ui/form/LoadState";

export const metadata: Metadata = {
  title: "Команда — Motion Community",
};

type Props = PageProps<"/admin/teams/[id]">;

// The id is URL data: read it inside the page's own <Suspense>, so the
// shell stays shared by every teams link and navigation stays instant.
const page = ({ params }: Props) => (
  <Suspense fallback={<FormSkeleton rows={4} />}>
    <Team params={params} />
  </Suspense>
);

async function Team({ params }: Pick<Props, "params">) {
  const id = parseId((await params).id);
  if (id === null) notFound();
  return <TeamAdminView id={id} />;
}

export default page;
