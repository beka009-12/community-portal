import type { UserRole } from "@/src/lib/api-enums";

export const LOGIN_PATH = "/login";

// The API refused the token: /login explains why the form is back.
export const RELOGIN_SESSION = `${LOGIN_PATH}?relogin=session`;

export const homeFor = (role: UserRole): string => (role === "Admin" ? "/admin" : "/account");
