import type { Metadata } from "next";
import { type FC, ReactNode, Suspense } from "react";
import CurrentPerson, { PersonSkeleton } from "@/src/components/dashboard/CurrentPerson";
import DashboardShell from "@/src/components/dashboard/DashboardShell";
import RequireRole from "@/src/components/RequireRole";

export const metadata: Metadata = {
  title: "Кабинет — Motion Community",
};

interface ILayout {
  children: ReactNode;
}

// Any signed-in member, the admin included: everyone has a profile.
const layout: FC<ILayout> = ({ children }) => {
  return (
    <DashboardShell
      area="account"
      person={
        <Suspense fallback={<PersonSkeleton />}>
          <CurrentPerson area="account" />
        </Suspense>
      }
    >
      <Suspense fallback={null}>
        <RequireRole>{children}</RequireRole>
      </Suspense>
    </DashboardShell>
  );
};

export default layout;
