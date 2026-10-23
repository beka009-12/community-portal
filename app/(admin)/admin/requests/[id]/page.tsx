import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import RequestView from "@/src/components/admin/requests/RequestView";
import { parseId } from "@/src/lib/membership";
import { FormSkeleton } from "@/src/ui/form/LoadState";

export const metadata: Metadata = {
  title: "Заявка — Motion Community",
};

type Props = PageProps<"/admin/requests/[id]">;

// The id is URL data: read it inside the page's own <Suspense>, so the
// shell stays shared by every requests link and navigation stays instant.
const page = ({ params }: Props) => (
  <Suspense fallback={<FormSkeleton rows={4} />}>
    <ClientRequest params={params} />
  </Suspense>
);

async function ClientRequest({ params }: Pick<Props, "params">) {
  const id = parseId((await params).id);
  if (id === null) notFound();
  return <RequestView id={id} />;
}

export default page;
