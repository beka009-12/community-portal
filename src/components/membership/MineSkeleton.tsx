import type { FC } from "react";
import FaceStack from "@/src/components/portal/FaceStack";
import scss from "./Mine.module.scss";

// Placeholder widths, different per card so the stack doesn't look stamped.
const NAMES = ["38%", "52%", "30%"];
const ABOUT = ["64%", "48%", "56%"];

interface IMineSkeletonProps {
  // The page's own fallback: the header isn't there yet either.
  header?: boolean;
}

const HeaderBones: FC = () => (
  <div className={scss.headBones}>
    <span className={scss.bone} />
    <span className={scss.bone} />
  </div>
);

// My teams while they load: the same wide cards, grey where the text goes.
export const TeamsSkeleton: FC<IMineSkeletonProps> = ({ header = false }) => (
  <div aria-busy="true" aria-label="Загрузка">
    {header && <HeaderBones />}
    <ul className={scss.teams} aria-hidden="true">
      {NAMES.map((name, index) => (
        <li key={name}>
          <div className={`${scss.team} ${scss.ghost}`}>
            <span className={`${scss.logo} ${scss.bone}`} />
            <span className={scss.text}>
              <span className={`${scss.boneLine} ${scss.bone}`} style={{ width: name }} />
              <span className={`${scss.boneLine} ${scss.bone}`} style={{ width: ABOUT[index] }} />
            </span>
            <span className={scss.people}>
              <FaceStack faces={undefined} />
            </span>
            <span />
          </div>
        </li>
      ))}
    </ul>
  </div>
);

// My projects while they load: cover cards with grey covers.
export const ProjectsSkeleton: FC<IMineSkeletonProps> = ({ header = false }) => (
  <div aria-busy="true" aria-label="Загрузка">
    {header && <HeaderBones />}
    <ul className={scss.projects} aria-hidden="true">
      {NAMES.map((name) => (
        <li key={name}>
          <div className={`${scss.project} ${scss.ghost}`}>
            <span className={`${scss.cover} ${scss.bone}`} />
            <span className={scss.projectBody}>
              <span className={`${scss.boneLine} ${scss.bone}`} style={{ width: name }} />
              <span className={scss.projectFoot}>
                <span className={`${scss.boneLine} ${scss.bone}`} style={{ width: "34%" }} />
                <FaceStack faces={undefined} />
              </span>
            </span>
          </div>
        </li>
      ))}
    </ul>
  </div>
);
