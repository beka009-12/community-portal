import type { Metadata } from "next";
import { Suspense } from "react";
import PortalHeader from "@/src/components/portal/PortalHeader";
import MyTasks from "@/src/components/tasks-sections/MyTasks";
import { FormSkeleton } from "@/src/ui/form/LoadState";

export const metadata: Metadata = {
  title: "Мои задачи — Motion Community",
};

// The filters are in the URL: read inside <Suspense>, so the header and
// the shell don't wait for them.
const page = () => {
  return (
    <>
      <PortalHeader area="account" title="Мои задачи" description="Где вы исполнитель, во всех ваших проектах." />
      <Suspense fallback={<FormSkeleton rows={6} />}>
        <MyTasks />
      </Suspense>
    </>
  );
};
export default page;
