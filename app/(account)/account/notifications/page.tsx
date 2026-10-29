import type { Metadata } from "next";
import { Suspense } from "react";
import PortalHeader from "@/src/components/portal/PortalHeader";
import Notifications, { ReadAllButton } from "@/src/components/notifications-sections/Notifications";
import { FormSkeleton } from "@/src/ui/form/LoadState";

export const metadata: Metadata = {
  title: "Уведомления — Motion Community",
};

// The filters are in the URL: read inside <Suspense>, so the header and
// the shell don't wait for them.
const page = () => {
  return (
    <>
      <PortalHeader
        area="account"
        title="Уведомления"
        description="Назначения, комментарии и упоминания в ваших задачах. Обновляются раз в минуту."
        action={<ReadAllButton />}
      />
      <Suspense fallback={<FormSkeleton rows={6} />}>
        <Notifications />
      </Suspense>
    </>
  );
};
export default page;
