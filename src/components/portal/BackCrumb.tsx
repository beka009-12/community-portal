"use client";

import { type FC, type ReactNode, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftIcon } from "@/src/ui/icons";
import { arriveAt, stepBefore, useTrail } from "./back-trail";
import scss from "./Kit.module.scss";

export interface IBackTarget {
  href: string;
  label: string;
}

export const CrumbLink: FC<IBackTarget> = ({ href, label }) => (
  <Link href={href} className={scss.crumb}>
    <ArrowLeftIcon />
    <span className={scss.crumbLabel}>{label}</span>
  </Link>
);

interface IBackCrumbProps {
  // This page's name in the back link of the page opened from it.
  name: string;
  // Where back leads when there's no way here to retrace: a link opened in
  // a new tab, or the first page after a rail section.
  fallback?: IBackTarget;
  // Shown when there's neither.
  children: ReactNode;
}

// Back retraces the way the member came (project → member → back to the
// project), not the page's own list.
const BackCrumb: FC<IBackCrumbProps> = ({ name, fallback, children }) => {
  const pathname = usePathname();
  const trail = useTrail();

  useEffect(() => {
    arriveAt(pathname, { label: name });
  }, [pathname, name]);

  const step = stepBefore(trail, pathname);
  if (!step) return fallback ? <CrumbLink {...fallback} /> : children;
  const label = step.label ?? (step.path === fallback?.href ? fallback.label : "Назад");
  return <CrumbLink href={step.href} label={label} />;
};

export default BackCrumb;
