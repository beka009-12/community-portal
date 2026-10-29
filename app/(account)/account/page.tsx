import type { Metadata } from "next";
import Link from "next/link";
import AccountHome from "@/src/components/home-sections/AccountHome";
import PortalHeader from "@/src/components/portal/PortalHeader";
import form from "@/src/ui/form/form.module.scss";
import { TasksIcon } from "@/src/ui/icons";

export const metadata: Metadata = {
  title: "Главная — Motion Community",
};

const page = () => {
  return (
    <>
      <PortalHeader
        area="account"
        title="Главная"
        action={
          <Link href="/account/tasks" className={form.button}>
            <TasksIcon />
            Мои задачи
          </Link>
        }
      />
      <AccountHome />
    </>
  );
};
export default page;
