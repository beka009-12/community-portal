import axios, { type AxiosRequestConfig, isAxiosError } from "axios";
import { RELOGIN_SESSION } from "@/src/server/auth/routes";

// Browser-side client. It only talks to our own /bff route, which adds the
// token from the httpOnly cookie, so the token never reaches JavaScript.
export const api = axios.create({
  baseURL: "/bff/ru",
});

// Next answers /path/ with a redirect to /path; the BFF puts Django's
// trailing slash back, so drop it here and save the round trip.
api.interceptors.request.use((config) => {
  config.url = config.url?.replace(/\/+(?=\?|$)/, "");
  return config;
});

// 401: the session is gone mid-page (it expired, the admin reset the
// password or blocked the account, so the refresh token was revoked). Sign in
// again instead of failing every request; /login clears the dead cookies.
api.interceptors.response.use(undefined, (error: unknown) => {
  if (isAxiosError(error) && error.response?.status === 401) window.location.assign(RELOGIN_SESSION);
  return Promise.reject(error);
});

// orval's mutator. React Query's abort signal arrives inside `config`.
export const customInstance = async <T>(config: AxiosRequestConfig): Promise<T> => {
  const { data } = await api.request<T>(config);
  return data;
};
