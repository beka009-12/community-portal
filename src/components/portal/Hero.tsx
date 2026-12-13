import type { FC, ReactNode } from "react";
import Image from "next/image";
import { mediaUrl } from "@/src/lib/media";
import scss from "./Kit.module.scss";

interface IHeroProps {
  title?: string;
  body?: string;
  action?: ReactNode;
  // The overview's banner: rings in the corner, as in the mockup.
  rings?: boolean;
}

// A step off the accent fill in the banner's corner: decoration only. The
// view box takes in the outer ring's stroke, or its edge is cut straight.
export const HeroRings: FC = () => (
  <svg className={scss.heroRings} width="260" height="260" viewBox="-4 -4 208 208" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="18">
      <circle cx="100" cy="100" r="30" />
      <circle cx="100" cy="100" r="62" />
      <circle cx="100" cy="100" r="94" />
    </g>
  </svg>
);

// The accent banner on top of a dashboard: what needs doing now.
const Hero: FC<IHeroProps> = ({ title, body, action, rings = false }) => (
  <section className={scss.hero}>
    {rings && <HeroRings />}
    <div className={scss.heroText}>
      {title && <h2 className={scss.heroTitle}>{title}</h2>}
      {body && <p className={scss.heroBody}>{body}</p>}
    </div>
    {action && <div className={scss.heroAction}>{action}</div>}
  </section>
);

// The banner while its words load: faint bars in the text's own colour.
export const HeroBones: FC = () => (
  <section className={scss.hero} aria-hidden="true">
    <HeroRings />
    <div className={scss.heroText}>
      <span className={`${scss.heroBone} ${scss.heroBoneTitle}`} style={{ width: "62%" }} />
      <span className={scss.heroBone} style={{ width: "88%" }} />
      <span className={scss.heroBone} style={{ width: "54%" }} />
    </div>
  </section>
);

export default Hero;

export type IdentityShape = "cover" | "logo" | "avatar";

const SHAPE_CLASS: Record<IdentityShape, string> = {
  cover: scss.identityCover,
  logo: scss.identityLogo,
  avatar: scss.identityAvatar,
};

// How wide each shape is drawn (Kit.module.scss): the browser takes the
// smallest resized copy that covers it.
const SHAPE_SIZES: Record<IdentityShape, string> = {
  cover: "(max-width: 600px) 100vw, 420px",
  logo: "112px",
  avatar: "96px",
};

interface IIdentityCardProps {
  // A project's or a team's picture fills its side; a company's logo and a
  // person's avatar sit in a tile next to the text.
  shape: IdentityShape;
  image: string | null | undefined;
  // Letters when there's no picture.
  fallback: string;
  tags?: ReactNode;
  title?: string;
  body: string | null | undefined;
  // In place of an empty body, muted.
  empty?: string;
  // A small muted line about the record itself (e.g. whether a person is on
  // the showcase), not part of its description.
  note?: string;
  // Top right: the record's actions (three dots).
  menu?: ReactNode;
}

// What a project, team or person is, on top of their page: their own
// picture and description on a plain card. The accent stays for the
// page's one action and for the dashboards' banners.
export const IdentityCard: FC<IIdentityCardProps> = ({ shape, image, fallback, tags, title, body, empty, note, menu }) => {
  const src = mediaUrl(image);
  const text = body?.trim() ? body : empty;
  return (
    <section className={`${scss.identity} ${shape === "cover" ? scss.identityFlow : scss.identityTile}`}>
      <span className={`${scss.identityMedia} ${SHAPE_CLASS[shape]}`} aria-hidden="true">
        {src ? <Image src={src} alt="" width={800} height={500} sizes={SHAPE_SIZES[shape]} /> : fallback}
      </span>
      <div className={scss.identityText}>
        {tags && <div className={scss.identityTags}>{tags}</div>}
        {title && <h2 className={scss.identityTitle}>{title}</h2>}
        {text && <p className={`${scss.identityBody} ${text === body ? "" : scss.identityEmpty}`}>{text}</p>}
        {note && <p className={scss.identityNote}>{note}</p>}
      </div>
      {menu && <div className={scss.identityMenu}>{menu}</div>}
    </section>
  );
};
