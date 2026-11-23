import type { Metadata } from "next";
import MonthCalendar from "@/src/components/portal/MonthCalendar";
import PortalHeader from "@/src/components/portal/PortalHeader";
import AdminOverview from "@/src/components/admin/overview/AdminOverview";

export const metadata: Metadata = {
  title: "Панель — Motion Community",
};

const page = () => {
  return (
    <>
      {/* No due dates here yet: the API has no tasks-by-date query for the admin. */}
      <PortalHeader area="admin" title="Панель" aside={<MonthCalendar />} />
      <AdminOverview />
    </>
  );
};
export default page;
