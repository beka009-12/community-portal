import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import UserView from "@/src/components/admin/users/UserView";
import { parseId } from "@/src/lib/membership";
import { FormSkeleton } from "@/src/ui/form/LoadState";

export const metadata: Metadata = {
  title: "Пользователь — Motion Community",
};

type Props = PageProps<"/admin/users/[id]">;

// The id is URL data: read it inside the page's own <Suspense>, so the
// shell stays shared by every users link and navigation stays instant.
const page = ({ params }: Props) => (
  <Suspense fallback={<FormSkeleton rows={4} />}>
    <User params={params} />
  </Suspense>
);

async function User({ params }: Pick<Props, "params">) {
  const id = parseId((await params).id);
  if (id === null) notFound();
  return <UserView id={id} />;
}

export default page;
