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
// on the showcase only when switched on, so the description says where.
// Whether it's on now, the card itself says (ProfileHero).
async function Header() {
  const { role } = await requireRole();
  return (
    <PortalHeader
      area="account"
      title="Профиль"
      description={
        role === "Admin"
          ? "Показ на витрине включается в админке, на вашей странице в «Участниках»."
          : "Так вас видят на витрине и в поиске тимлидов."
      }
    />
  );
}

export default page;
