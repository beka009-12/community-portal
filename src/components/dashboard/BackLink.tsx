import type { FC } from "react";
import Link from "next/link";
import { ArrowLeftIcon } from "@/src/ui/icons";
import scss from "./BackLink.module.scss";

interface IBackLinkProps {
  href: string;
  children: string;
}

// Above a detail page's title: back to the list it was opened from.
const BackLink: FC<IBackLinkProps> = ({ href, children }) => (
  <Link href={href} className={scss.BackLink}>
    <ArrowLeftIcon />
    {children}
  </Link>
);

export default BackLink;
