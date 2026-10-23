import type { Metadata } from "next";
import Resume from "@/src/components/Resume";

export const metadata: Metadata = {
  title: "Резюме — Motion Community",
};

const page = () => {
  return <Resume />;
};
export default page;
