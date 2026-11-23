import type { Metadata } from "next";
import PortalHeader from "@/src/components/portal/PortalHeader";
import Settings from "@/src/components/Settings";

export const metadata: Metadata = {
  title: "Настройки — Motion Community",
};

// The same choices as the cabinet's: they live in the browser, so a change
// here shows in both.
const page = () => {
  return (
    <>
      <PortalHeader area="admin" title="Настройки" description="Как портал выглядит у вас. Видно только вам и только в этом браузере." />
      <Settings />
    </>
  );
};
export default page;
