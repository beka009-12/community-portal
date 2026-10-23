import type { Metadata } from "next";
import AdminOverview from "@/src/components/admin/overview/AdminOverview";
import PageHeader from "@/src/components/dashboard/PageHeader";

export const metadata: Metadata = {
  title: "Обзор — Motion Community",
};

const page = () => {
  return (
    <>
      <PageHeader title="Обзор" description="Сводка по сообществу: участники, команды, проекты и новые заявки." />
      <AdminOverview />
    </>
  );
};
export default page;
