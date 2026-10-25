import type { FC } from "react";
import Link from "next/link";
import { ChevronRightIcon } from "@/src/ui/icons";
import Avatar from "./Avatar";
import scss from "./Membership.module.scss";

export interface ILinkItem {
  key: number | string;
  href: string;
  title: string;
  image?: string | null;
  // The letter without an image; the title's first one by default.
  fallback?: string;
  meta: string[];
  tag?: string;
  // The tag needs attention, e.g. a new request.
  accent?: boolean;
}

interface ILinkListProps {
  items: ILinkItem[];
  empty: string;
}

// Teams and projects: a row per item that opens its page.
const LinkList: FC<ILinkListProps> = ({ items, empty }) =>
  items.length === 0 ? (
    <p className={scss.empty}>{empty}</p>
  ) : (
    <ul className={scss.list}>
      {items.map((item) => (
        <li key={item.key}>
          <Link href={item.href} className={`${scss.row} ${scss.rowLink}`}>
            <Avatar image={item.image} fallback={(item.fallback ?? item.title).charAt(0).toUpperCase()} square />
            <span className={scss.text}>
              <span className={scss.name}>{item.title}</span>
              {item.meta.filter(Boolean).map((line) => (
                <span key={line} className={scss.meta}>
                  {line}
                </span>
              ))}
            </span>
            {item.tag && <span className={`${scss.tag} ${item.accent ? scss.tagLead : ""}`}>{item.tag}</span>}
            <span className={scss.chevron}>
              <ChevronRightIcon />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );

export default LinkList;
