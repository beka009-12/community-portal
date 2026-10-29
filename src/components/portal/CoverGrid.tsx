import type { FC } from "react";
import Image from "next/image";
import Link from "next/link";
import { mediaUrl } from "@/src/lib/media";
import Tag from "./Tag";
import scss from "./Kit.module.scss";

export interface ICoverItem {
  key: number | string;
  href: string;
  title: string;
  caption?: string;
  image?: string | null;
  // On the picture's corner, e.g. the project's status.
  tag?: string;
}

interface ICoverGridProps {
  items: ICoverItem[];
  empty: string;
  // Team logos sit whole on the card; project covers fill it.
  fit?: "cover" | "logo";
}

// Projects and teams: a card per item with its picture on top.
const CoverGrid: FC<ICoverGridProps> = ({ items, empty, fit = "cover" }) => {
  if (items.length === 0) return <p className={scss.plainEmpty}>{empty}</p>;
  return (
    <ul className={scss.covers}>
      {items.map((item) => {
        const src = mediaUrl(item.image);
        return (
          <li key={item.key}>
            <Link href={item.href} className={scss.cover}>
              <span className={`${scss.coverImage} ${fit === "logo" ? scss.coverLogo : ""}`} aria-hidden="true">
                {src ? <Image src={src} alt="" width={480} height={300} unoptimized /> : item.title.charAt(0).toUpperCase()}
                {item.tag && <Tag text={item.tag} className={scss.coverTag} />}
              </span>
              <span className={scss.coverBody}>
                <b>{item.title}</b>
                {item.caption && <small>{item.caption}</small>}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default CoverGrid;
