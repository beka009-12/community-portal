import type { Metadata } from "next";
import { type FC, ReactNode, Suspense } from "react";
import PortalAccount, { PortalAccountSkeleton } from "@/src/components/portal/PortalAccount";
import PortalShell from "@/src/components/portal/PortalShell";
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
    <PortalShell
      area="account"
      account={
        <Suspense fallback={<PortalAccountSkeleton area="account" />}>
          <PortalAccount area="account" />
        </Suspense>
      }
    >
      <Suspense fallback={null}>
        <RequireRole>{children}</RequireRole>
      </Suspense>
    </PortalShell>
  );
};

export default layout;
