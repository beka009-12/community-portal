"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { loginWithPassword, logoutFromApi } from "@/src/server/api/auth";
import { ApiError } from "@/src/server/api/client";
import { LOGIN_PATH, homeFor } from "@/src/server/auth/routes";
import { endSession, readTokens, startSession } from "@/src/server/auth/session";

export interface LoginFieldErrors {
  username?: string;
  password?: string;
}

export interface LoginState {
  error?: string;
  fieldErrors?: LoginFieldErrors;
  // Echoed back so the login survives React's post-action form reset.
  username?: string;
}

// Django's own limit for usernames.
const MAX_USERNAME = 150;
const MAX_PASSWORD = 128;

const validate = (username: string, password: string): LoginFieldErrors => {
  const errors: LoginFieldErrors = {};
  if (!username) errors.username = "Введите логин";
  else if (username.length > MAX_USERNAME) errors.username = "Слишком длинный логин";
  if (!password) errors.password = "Введите пароль";
  else if (password.length > MAX_PASSWORD) errors.password = "Слишком длинный пароль";
  return errors;
};

const loginErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
    if (error.status === 400 || error.status === 401) return "Неверный логин или пароль.";
    if (error.status === 429) return "Слишком много попыток входа. Подождите минуту и попробуйте снова.";
  }
  console.error("Login failed", error);
  return "Сервер недоступен. Попробуйте позже.";
};

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const rawUsername = formData.get("username");
  const password = formData.get("password");
  if (typeof rawUsername !== "string" || typeof password !== "string") {
    return { error: "Не удалось отправить форму. Обновите страницу и попробуйте снова." };
  }

  const username = rawUsername.trim();
  const fieldErrors = validate(username, password);
  if (fieldErrors.username || fieldErrors.password) return { fieldErrors, username };

  // "Inactive" only means the profile isn't filled in yet: such a member
  // still signs in, that's how they fill it. A banned account gets 401.
  let home: string;
  try {
    const clientIp = (await headers()).get("x-forwarded-for");
    const { access, refresh, user } = await loginWithPassword(username, password, clientIp);
    await startSession({ access, refresh, userId: user.id, role: user.role });
    home = homeFor(user.role);
  } catch (error) {
    return { error: loginErrorMessage(error), username };
  }
  redirect(home);
}

export async function logout(): Promise<void> {
  const { refresh } = await readTokens();
  if (refresh) {
    try {
      await logoutFromApi(refresh);
    } catch (error) {
      // The session ends here either way; 400 means the token was already revoked.
      if (!(error instanceof ApiError && error.status === 400)) console.error("API logout failed", error);
    }
  }
  await endSession();
  redirect("/");
}

// A new password revokes every refresh token (API.md), so this session can't
// renew itself: send the member to sign in with the new password right away.
export async function endSessionAfterPasswordChange(): Promise<void> {
  await endSession();
  redirect(`${LOGIN_PATH}?relogin=password`);
}
