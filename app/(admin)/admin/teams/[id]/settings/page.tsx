import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import TeamSettings from "@/src/components/admin/teams/TeamSettings";
import { parseId } from "@/src/lib/membership";
import { FormSkeleton } from "@/src/ui/form/LoadState";

export const metadata: Metadata = {
  title: "Настройки команды — Motion Community",
};

type Props = PageProps<"/admin/teams/[id]/settings">;

// The id is URL data: read it inside the page's own <Suspense>, like the
// team page itself.
const page = ({ params }: Props) => (
  <Suspense fallback={<FormSkeleton rows={4} />}>
    <Settings params={params} />
  </Suspense>
);

async function Settings({ params }: Pick<Props, "params">) {
  const id = parseId((await params).id);
  if (id === null) notFound();
  return <TeamSettings id={id} />;
}

export default page;
