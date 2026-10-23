import type { Metadata } from "next";
import PageHeader from "@/src/components/dashboard/PageHeader";
import MyProjects from "@/src/components/projects-sections/MyProjects";

export const metadata: Metadata = {
  title: "Мои проекты — Motion Community",
};

const page = () => {
  return (
    <>
      <PageHeader title="Мои проекты" description="Проекты, в которых вы участвуете, и ваша роль в каждом." />
      <MyProjects />
    </>
  );
};
export default page;
