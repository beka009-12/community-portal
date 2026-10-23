import { z } from "zod";
import { UserCreateRole } from "@/src/api/generated/models";
import { optionalEmail, optionalText, parseForm } from "./form";

const ROLES = Object.values(UserCreateRole) as [UserCreateRole, ...UserCreateRole[]];

// Django's username rule, kept to Latin: logins get typed on any keyboard.
const username = z
  .string({ error: "Введите логин" })
  .trim()
  .min(1, "Введите логин")
  .max(150, "Не больше 150 символов")
  .regex(/^[\w.@+-]+$/, "Только латиница, цифры и . @ + - _");

// The API checks the rest (common passwords, similarity to the login).
const password = z.string({ error: "Введите пароль" }).min(8, "Минимум 8 символов").max(128, "Не больше 128 символов");

const role = z.enum(ROLES, "Выберите роль");

// POST users/: just the way in; the member fills in the profile.
const userCreateSchema = z.object({ username, password, role });

// PATCH users/{id}/. No role on your own account: it comes disabled, so the
// form doesn't send it.
const userAccountSchema = z.object({
  username,
  first_name: optionalText(150),
  last_name: optionalText(150),
  email: optionalEmail(),
  role: role.optional(),
});

export type UserCreateValues = z.infer<typeof userCreateSchema>;
export type UserAccountValues = z.infer<typeof userAccountSchema>;
export const USER_CREATE_FIELDS = ["username", "password", "role"] as const;
export const USER_ACCOUNT_FIELDS = ["username", "first_name", "last_name", "email", "role"] as const;

export const parseUserCreate = (formData: FormData) => parseForm(userCreateSchema, formData);
export const parseUserAccount = (formData: FormData) => parseForm(userAccountSchema, formData);
