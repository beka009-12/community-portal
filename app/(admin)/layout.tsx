import type { Metadata } from "next";
import { type FC, ReactNode, Suspense } from "react";
import AccountLinks, { AccountLinksSkeleton } from "@/src/components/dashboard/AccountLinks";
import DashboardShell from "@/src/components/dashboard/DashboardShell";
import RequireRole from "@/src/components/RequireRole";

export const metadata: Metadata = {
  title: "Админка — Motion Community",
};

interface ILayout {
  children: ReactNode;
}

const layout: FC<ILayout> = ({ children }) => {
  return (
    <DashboardShell
      area="admin"
      account={
        <Suspense fallback={<AccountLinksSkeleton />}>
          <AccountLinks area="admin" />
        </Suspense>
      }
    >
      <Suspense fallback={null}>
        <RequireRole roles={["Admin"]}>{children}</RequireRole>
      </Suspense>
    </DashboardShell>
  );
};

export default layout;
