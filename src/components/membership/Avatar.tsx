import type { FC } from "react";
import Image from "next/image";
import { mediaUrl } from "@/src/lib/media";
import scss from "./Membership.module.scss";

interface IAvatarProps {
  image: string | null | undefined;
  // Initials (people) or the first letter (teams, projects) when there's no image.
  fallback: string;
  square?: boolean;
}

const Avatar: FC<IAvatarProps> = ({ image, fallback, square }) => {
  const src = mediaUrl(image);
  return (
    <span className={`${scss.avatar} ${square ? scss.avatarSquare : ""}`} aria-hidden="true">
      {src ? <Image src={src} alt="" width={44} height={44} unoptimized /> : fallback}
    </span>
  );
};

export default Avatar;
