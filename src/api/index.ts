import axios, { type AxiosRequestConfig } from "axios";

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

// orval's mutator. React Query's abort signal arrives inside `config`.
export const customInstance = async <T>(config: AxiosRequestConfig): Promise<T> => {
  const { data } = await api.request<T>(config);
  return data;
};
