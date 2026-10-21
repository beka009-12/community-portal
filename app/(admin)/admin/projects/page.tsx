import type { Metadata } from "next";
import ComingSoon from "@/src/components/dashboard/ComingSoon";
import PageHeader from "@/src/components/dashboard/PageHeader";

export const metadata: Metadata = {
  title: "Проекты — Motion Community",
};

const page = () => {
  return (
    <>
      <PageHeader title="Проекты" description="Проекты сообщества: статусы, категории, команды и участники." />
      <ComingSoon>Здесь появится список проектов с фильтрами по статусу и команде.</ComingSoon>
    </>
  );
};
export default page;
