import type { Metadata } from "next";
import ComingSoon from "@/src/components/dashboard/ComingSoon";
import PageHeader from "@/src/components/dashboard/PageHeader";

export const metadata: Metadata = {
  title: "Заявки — Motion Community",
};

const page = () => {
  return (
    <>
      <PageHeader title="Заявки" description="Заявки клиентов: от новой до принятой или отклонённой." />
      <ComingSoon>Здесь появится список заявок и смена их статуса.</ComingSoon>
    </>
  );
};
export default page;
