import type { FC } from "react";
import Image from "next/image";
import { mediaUrl } from "@/src/lib/media";
import scss from "./Kit.module.scss";

export interface IFace {
  key: number | string;
  initials: string;
  image?: string | null;
}

interface IFaceStackProps {
  // undefined while the people load: empty circles hold the place.
  faces: IFace[] | undefined;
  shown?: number;
}

const PLACEHOLDERS = [0, 1, 2];

// The first few faces of a team or project, overlapping, and how many more.
// Decoration: the count beside it says the same in words.
const FaceStack: FC<IFaceStackProps> = ({ faces, shown = 4 }) => {
  if (faces === undefined) {
    return (
      <span className={scss.faces} aria-hidden="true">
        {PLACEHOLDERS.map((key) => (
          <span key={key} className={`${scss.face} ${scss.facePending}`} />
        ))}
      </span>
    );
  }
  const rest = faces.length - shown;
  return (
    <span className={scss.faces} aria-hidden="true">
      {faces.slice(0, shown).map((face, index) => {
        const src = mediaUrl(face.image);
        // Each face lies over the next one, so the initials stay whole.
        return (
          <span key={face.key} className={scss.face} style={{ zIndex: shown - index }}>
            {src ? <Image src={src} alt="" width={36} height={36} unoptimized /> : face.initials}
          </span>
        );
      })}
      {rest > 0 && <span className={`${scss.face} ${scss.faceMore}`}>+{rest}</span>}
    </span>
  );
};

export default FaceStack;
