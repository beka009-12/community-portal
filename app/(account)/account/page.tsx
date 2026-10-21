import type { Metadata } from "next";
import ComingSoon from "@/src/components/dashboard/ComingSoon";
import PageHeader from "@/src/components/dashboard/PageHeader";

export const metadata: Metadata = {
  title: "Профиль — Motion Community",
};

const page = () => {
  return (
    <>
      <PageHeader title="Профиль" description="Имя, должность, «о себе», навыки и ссылки. Заполненный профиль попадает на витрину сообщества." />
      <ComingSoon>Здесь можно будет редактировать профиль и загрузить аватар.</ComingSoon>
    </>
  );
};
export default page;
