import type { MemberShort } from "@/src/api/generated/models";

export type MembershipRole = "Team_Lead" | "Member";

export interface IMembership {
  user?: MemberShort;
  role?: MembershipRole;
}

// The person's role in a team or project; undefined when they aren't in it.
export const roleIn = (members: readonly IMembership[] | undefined, userId: number | undefined): MembershipRole | undefined =>
  userId === undefined ? undefined : members?.find((member) => member.user?.id === userId)?.role;

// API rules: a lead adds and removes regular members only (never another
// lead, never a role change); the admin can do anything.
export const canManageMembers = (role: MembershipRole | undefined, accountRole: string | undefined): boolean =>
  role === "Team_Lead" || accountRole === "Admin";

export const canRemove = (member: IMembership, accountRole: string | undefined): boolean =>
  accountRole === "Admin" || member.role === "Member";

// Route ids come from the URL: anything but a positive integer is a 404.
export const parseId = (value: string): number | null => (/^[1-9]\d{0,9}$/.test(value) ? Number(value) : null);
