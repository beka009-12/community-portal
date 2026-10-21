import type { Metadata } from "next";
import ComingSoon from "@/src/components/dashboard/ComingSoon";
import PageHeader from "@/src/components/dashboard/PageHeader";

export const metadata: Metadata = {
  title: "Мои команды — Motion Community",
};

const page = () => {
  return (
    <>
      <PageHeader title="Мои команды" description="Команды, в которых вы состоите, и их состав." />
      <ComingSoon>Здесь появится список ваших команд. Тимлид сможет добавлять участников.</ComingSoon>
    </>
  );
};
export default page;
