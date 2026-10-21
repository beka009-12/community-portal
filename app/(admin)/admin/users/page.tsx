import type { Metadata } from "next";
import ComingSoon from "@/src/components/dashboard/ComingSoon";
import PageHeader from "@/src/components/dashboard/PageHeader";

export const metadata: Metadata = {
  title: "Пользователи — Motion Community",
};

const page = () => {
  return (
    <>
      <PageHeader title="Пользователи" description="Выдача логинов новым участникам, роли и блокировка аккаунтов." />
      <ComingSoon>Здесь появится список пользователей с поиском и фильтрами.</ComingSoon>
    </>
  );
};
export default page;
