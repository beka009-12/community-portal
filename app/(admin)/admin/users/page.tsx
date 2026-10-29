import type { Metadata } from "next";
import { Suspense } from "react";
import PortalHeader from "@/src/components/portal/PortalHeader";
import UserCreate from "@/src/components/admin/users/UserCreate";
import UsersAdmin from "@/src/components/admin/users/UsersAdmin";
import { FormSkeleton } from "@/src/ui/form/LoadState";

export const metadata: Metadata = {
  title: "Пользователи — Motion Community",
};

// The filters are in the URL: read inside <Suspense>, so the header and
// the shell don't wait for them.
const page = () => {
  return (
    <>
      <PortalHeader area="admin" title="Пользователи" action={<UserCreate />} />
      <Suspense fallback={<FormSkeleton rows={6} />}>
        <UsersAdmin />
      </Suspense>
    </>
  );
};
export default page;
