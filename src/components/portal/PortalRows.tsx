import type { FC, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { mediaUrl } from "@/src/lib/media";
import { ChevronRightIcon } from "@/src/ui/icons";
import Tag, { type TagTone } from "./Tag";
import scss from "./Kit.module.scss";

export interface IPortalRow {
  key: number | string;
  href: string;
  title: string;
  subtitle?: string;
  image?: string | null;
  // Initials (people) or the first letter (companies).
  fallback: string;
  square?: boolean;
  // A short column before the tag, e.g. the role or the date.
  meta?: string;
  // Under the subtitle, not interactive: the whole row is the link.
  extra?: ReactNode;
  tag?: { text: string; tone: TagTone };
}

interface IPortalRowsProps {
  rows: IPortalRow[];
  empty: string;
  // Under the rows, inside the card: the pager.
  footer?: ReactNode;
}

interface IRowAvatarProps {
  image: string | null | undefined;
  fallback: string;
  square?: boolean;
}

export const RowAvatar: FC<IRowAvatarProps> = ({ image, fallback, square }) => {
  const src = mediaUrl(image);
  return (
    <span className={`${scss.avatar} ${square ? scss.avatarSquare : ""}`} aria-hidden="true">
      {src ? <Image src={src} alt="" width={44} height={44} unoptimized /> : fallback}
    </span>
  );
};

// People and requests: a row per item, the whole row opens its page.
const PortalRows: FC<IPortalRowsProps> = ({ rows, empty, footer }) => (
  <div className={scss.rows}>
    {rows.length === 0 ? (
      <p className={scss.plainEmpty}>{empty}</p>
    ) : (
      <ul>
        {rows.map((row) => (
          <li key={row.key}>
            <Link href={row.href} className={scss.row}>
              <RowAvatar image={row.image} fallback={row.fallback} square={row.square} />
              <span className={scss.rowText}>
                <b>{row.title}</b>
                {row.subtitle && <small>{row.subtitle}</small>}
                {row.extra}
              </span>
              {row.meta !== undefined && <span className={scss.rowMeta}>{row.meta}</span>}
              <span className={scss.rowTag}>{row.tag && <Tag text={row.tag.text} tone={row.tag.tone} />}</span>
              <span className={scss.chevron}>
                <ChevronRightIcon />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    )}
    {footer && <div className={scss.rowsFooter}>{footer}</div>}
  </div>
);

export default PortalRows;
