// Values exactly as the API sends them (API.md). Labels for the UI will come
// from GET choices/, not from here.

export const USER_ROLES = ["Admin", "Member"] as const;
export type UserRole = (typeof USER_ROLES)[number];

// Until GET choices/ ships with the new API.
export const USER_ROLE_LABELS: Record<UserRole, string> = {
  Admin: "Администратор",
  Member: "Участник",
};

// "Active" once the profile has a name, bio or skills; not a ban (that is is_active).
export const USER_STATUSES = ["Active", "Inactive"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];
