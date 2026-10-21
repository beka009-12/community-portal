import type { Metadata } from "next";
import ComingSoon from "@/src/components/dashboard/ComingSoon";
import PageHeader from "@/src/components/dashboard/PageHeader";

export const metadata: Metadata = {
  title: "Обзор — Motion Community",
};

const page = () => {
  return (
    <>
      <PageHeader title="Обзор" description="Сводка по сообществу: участники, команды, проекты и новые заявки." />
      <ComingSoon>Здесь появятся цифры по сообществу и последние заявки клиентов.</ComingSoon>
    </>
  );
};
export default page;
