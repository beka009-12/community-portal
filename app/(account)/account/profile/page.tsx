import type { Metadata } from "next";
import { Suspense } from "react";
import Account from "@/src/components/Account";
import PortalHeader from "@/src/components/portal/PortalHeader";
import { requireRole } from "@/src/server/auth/dal";

export const metadata: Metadata = {
  title: "Профиль — Motion Community",
};

const page = () => (
  <>
    <Suspense fallback={<PortalHeader area="account" title="Профиль" />}>
      <Header />
    </Suspense>
    <Account />
  </>
);

// The role comes from the session cookie (no API call): an admin's card is
// never on the showcase, so the description says that instead.
async function Header() {
  const { role } = await requireRole();
  return (
    <PortalHeader
      area="account"
      title="Профиль"
      description={
        role === "Admin" ? "Аккаунт администратора на витрине не показывается." : "Так вас видят на витрине и в поиске тимлидов."
      }
    />
  );
}

export default page;
