import type { Metadata } from "next";
import ComingSoon from "@/src/components/dashboard/ComingSoon";
import PageHeader from "@/src/components/dashboard/PageHeader";

export const metadata: Metadata = {
  title: "Команды — Motion Community",
};

const page = () => {
  return (
    <>
      <PageHeader title="Команды" description="Создание команд, состав и тимлиды." />
      <ComingSoon>Здесь появится список команд и управление их составом.</ComingSoon>
    </>
  );
};
export default page;
