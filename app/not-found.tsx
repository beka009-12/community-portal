import type { Metadata } from "next";
import NotFound from "@/src/components/NotFound";

export const metadata: Metadata = {
  title: "Страница не найдена — Motion Community",
};

const page = () => {
  return <NotFound />;
};
export default page;
