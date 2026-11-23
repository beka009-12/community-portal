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

export type CoverFit = "cover" | "logo";

interface ICoverCardProps {
  item: ICoverItem;
  fit: CoverFit;
}

export const CoverCard: FC<ICoverCardProps> = ({ item, fit }) => {
  const src = mediaUrl(item.image);
  return (
    <Link href={item.href} className={scss.cover}>
      <span className={`${scss.coverImage} ${fit === "logo" ? scss.coverLogo : ""}`} aria-hidden="true">
        {src ? <Image src={src} alt="" width={480} height={300} sizes="(max-width: 600px) 100vw, 400px" /> : item.title.charAt(0).toUpperCase()}
        {item.tag && <Tag text={item.tag} className={scss.coverTag} />}
      </span>
      <span className={scss.coverBody}>
        <b>{item.title}</b>
        {item.caption && <small>{item.caption}</small>}
      </span>
    </Link>
  );
};
