import type { Metadata } from "next";
import PortalHeader from "@/src/components/portal/PortalHeader";
import AdminOverview from "@/src/components/admin/overview/AdminOverview";

export const metadata: Metadata = {
  title: "Обзор — Motion Community",
};

const page = () => {
  return (
    <>
      <PortalHeader area="admin" title="Обзор" />
      <AdminOverview />
    </>
  );
};
export default page;
