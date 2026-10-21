import type { Metadata } from "next";
import ComingSoon from "@/src/components/dashboard/ComingSoon";
import PageHeader from "@/src/components/dashboard/PageHeader";

export const metadata: Metadata = {
  title: "Резюме — Motion Community",
};

const page = () => {
  return (
    <>
      <PageHeader title="Резюме" description="Опыт работы, образование, языки и сертификаты — одно резюме, которое видят клиенты." />
      <ComingSoon>Здесь появятся разделы резюме с добавлением, правкой и удалением записей.</ComingSoon>
    </>
  );
};
export default page;
