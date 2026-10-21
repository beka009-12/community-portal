import type { Metadata } from "next";
import Welcome from "@/src/components/Welcome";

export const metadata: Metadata = {
  title: "Кабинет участников — Motion Community",
};

const page = () => {
  return <Welcome />;
};
export default page;
