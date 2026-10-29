import type { Metadata } from "next";
import { type FC, ReactNode, Suspense } from "react";
import PortalAccount, { PortalAccountSkeleton } from "@/src/components/portal/PortalAccount";
import PortalShell from "@/src/components/portal/PortalShell";
import RequireRole from "@/src/components/RequireRole";

export const metadata: Metadata = {
  title: "Админка — Motion Community",
};

interface ILayout {
  children: ReactNode;
}

const layout: FC<ILayout> = ({ children }) => {
  return (
    <PortalShell
      area="admin"
      account={
        <Suspense fallback={<PortalAccountSkeleton area="admin" />}>
          <PortalAccount area="admin" />
        </Suspense>
      }
    >
      <Suspense fallback={null}>
        <RequireRole roles={["Admin"]}>{children}</RequireRole>
      </Suspense>
    </PortalShell>
  );
};

export default layout;
