import type { FC } from "react";
import Link from "next/link";
import scss from "./Membership.module.scss";

interface IMissingProps {
  text: string;
  backHref: string;
  backLabel: string;
}

// A detail page whose team or project the API answers 404 for.
const Missing: FC<IMissingProps> = ({ text, backHref, backLabel }) => (
  <p className={scss.empty}>
    {text} <Link href={backHref}>{backLabel}</Link>
  </p>
);

export default Missing;
