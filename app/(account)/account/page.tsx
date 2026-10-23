import type { Metadata } from "next";
import Account from "@/src/components/Account";

export const metadata: Metadata = {
  title: "Профиль — Motion Community",
};

const page = () => {
  return <Account />;
};
export default page;
