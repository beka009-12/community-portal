import type { Metadata } from "next";
import { Suspense } from "react";
import RequestsAdmin from "@/src/components/admin/requests/RequestsAdmin";
import PageHeader from "@/src/components/dashboard/PageHeader";
import { FormSkeleton } from "@/src/ui/form/LoadState";

export const metadata: Metadata = {
  title: "Заявки — Motion Community",
};

// The filters are in the URL: read inside <Suspense>, so the header and
// the shell don't wait for them.
const page = () => {
  return (
    <>
      <PageHeader title="Заявки" description="Заявки клиентов: от новой до принятой или отклонённой." />
      <Suspense fallback={<FormSkeleton rows={6} />}>
        <RequestsAdmin />
      </Suspense>
    </>
  );
};
export default page;
