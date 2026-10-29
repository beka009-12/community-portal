import type { Metadata } from "next";
import Account from "@/src/components/Account";
import PortalHeader from "@/src/components/portal/PortalHeader";

export const metadata: Metadata = {
  title: "Профиль — Motion Community",
};

const page = () => {
  return (
    <>
      <PortalHeader area="account" title="Профиль" description="Так вас видят на витрине и в поиске тимлидов." />
      <Account />
    </>
  );
};
export default page;
