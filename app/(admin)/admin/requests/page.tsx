import type { Metadata } from "next";
import { Suspense } from "react";
import PortalHeader from "@/src/components/portal/PortalHeader";
import RequestsAdmin from "@/src/components/admin/requests/RequestsAdmin";
import { FormSkeleton } from "@/src/ui/form/LoadState";

export const metadata: Metadata = {
  title: "Заявки — Motion Community",
};

// The filters are in the URL: read inside <Suspense>, so the header and
// the shell don't wait for them.
const page = () => {
  return (
    <>
      <PortalHeader area="admin" title="Заявки" description="Приходят с формы на сайте." />
      <Suspense fallback={<FormSkeleton rows={6} />}>
        <RequestsAdmin />
      </Suspense>
    </>
  );
};
export default page;
