import type { Metadata } from "next";
import Link from "next/link";
import AccountHome from "@/src/components/home-sections/AccountHome";
import TaskCalendar from "@/src/components/home-sections/TaskCalendar";
import kit from "@/src/components/portal/Kit.module.scss";
import PortalHeader from "@/src/components/portal/PortalHeader";
import form from "@/src/ui/form/form.module.scss";
import { TasksIcon } from "@/src/ui/icons";

export const metadata: Metadata = {
  title: "Панель — Motion Community",
};

const page = () => {
  return (
    <>
      <PortalHeader
        area="account"
        title="Панель"
        aside={<TaskCalendar />}
        action={
          // The phone has «Задачи» in its bottom menu.
          <span className={kit.wideOnly}>
            <Link href="/account/tasks" className={form.button}>
              <TasksIcon />
              Мои задачи
            </Link>
          </span>
        }
      />
      <AccountHome />
    </>
  );
};
export default page;
