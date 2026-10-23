export interface PersonName {
  first_name?: string;
  last_name?: string;
  username?: string;
}

// A fresh member has no name yet: the login stands in for it.
export const displayName = ({ first_name = "", last_name = "", username = "" }: PersonName): string =>
  `${first_name} ${last_name}`.trim() || username;

export const initials = ({ first_name = "", last_name = "", username = "" }: PersonName): string =>
  (`${first_name.charAt(0)}${last_name.charAt(0)}` || username.charAt(0) || "?").toUpperCase();
