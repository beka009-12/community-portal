import type { ReactNode } from "react";
import type { UserRole } from "@/src/lib/api-enums";
import { requireRole } from "@/src/server/auth/dal";

interface IRequireRoleProps {
  roles?: UserRole[];
  children: ReactNode;
}

// Renders the section only for a signed-in member with one of `roles`.
// It reads the session cookie, so with Cache Components it must sit inside
// <Suspense>: the layout's frame still renders right away.
const RequireRole = async ({ roles = [], children }: IRequireRoleProps) => {
  await requireRole(...roles);
  return <>{children}</>;
};

export default RequireRole;
