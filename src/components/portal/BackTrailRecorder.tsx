"use client";

import { type FC, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { arriveAt } from "./back-trail";

// Puts every page on the back trail, filters in its URL included, so coming
// back to a filtered board keeps the filters.
const BackTrailRecorder: FC = () => {
  const pathname = usePathname();
  const search = useSearchParams().toString();

  useEffect(() => {
    arriveAt(pathname, { href: search ? `${pathname}?${search}` : pathname });
  }, [pathname, search]);

  return null;
};

export default BackTrailRecorder;
