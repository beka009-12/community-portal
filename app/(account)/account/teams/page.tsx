import type { Metadata } from "next";
import PageHeader from "@/src/components/dashboard/PageHeader";
import MyTeams from "@/src/components/teams-sections/MyTeams";

export const metadata: Metadata = {
  title: "Мои команды — Motion Community",
};

const page = () => {
  return (
    <>
      <PageHeader title="Мои команды" description="Команды, в которых вы состоите, и ваша роль в каждой." />
      <MyTeams />
    </>
  );
};
export default page;
