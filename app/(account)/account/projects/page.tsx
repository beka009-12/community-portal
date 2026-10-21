import type { Metadata } from "next";
import ComingSoon from "@/src/components/dashboard/ComingSoon";
import PageHeader from "@/src/components/dashboard/PageHeader";

export const metadata: Metadata = {
  title: "Мои проекты — Motion Community",
};

const page = () => {
  return (
    <>
      <PageHeader title="Мои проекты" description="Проекты, в которых вы участвуете, и ваша роль в каждом." />
      <ComingSoon>Здесь появится список ваших проектов. Тимлид сможет обновлять карточку своего проекта.</ComingSoon>
    </>
  );
};
export default page;
