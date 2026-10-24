import type { Metadata } from "next";
import Login from "@/src/components/Login";

export const metadata: Metadata = {
  title: "Вход — Motion Community",
};

type Props = PageProps<"/login">;

const page = ({ searchParams }: Props) => {
  return <Login searchParams={searchParams} />;
};
export default page;
