import { isAxiosError } from "axios";
import type { FieldErrors } from "@/src/lib/validation/form";

export interface FormFailure {
  message?: string;
  fieldErrors: FieldErrors;
}

const FAILED = "Не удалось сохранить. Попробуйте позже.";

export const isNotFound = (error: unknown): boolean => isAxiosError(error) && error.response?.status === 404;

export const isForbidden = (error: unknown): boolean => isAxiosError(error) && error.response?.status === 403;

const textOf = (value: unknown): string | undefined => {
  if (typeof value === "string") return value;
  if (!Array.isArray(value)) return undefined;
  const texts = value.filter((item): item is string => typeof item === "string");
  return texts.length > 0 ? texts.join(" ") : undefined;
};

// DRF answers 400 with {field: ["…"]} and the rest with {detail} (API.md).
// An error for a field the form doesn't show goes to the form message.
export function toFormFailure(error: unknown, fields: readonly string[]): FormFailure {
  if (!isAxiosError<unknown>(error) || !error.response) {
    console.error("Request failed", error);
    return { message: "Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.", fieldErrors: {} };
  }

  const { status, data } = error.response;
  if (status === 401) return { message: "Сессия закончилась. Обновите страницу и войдите снова.", fieldErrors: {} };
  if (status === 413) return { message: "Файл слишком большой.", fieldErrors: {} };
  if (status === 429) return { message: "Слишком много запросов. Подождите минуту и попробуйте снова.", fieldErrors: {} };

  const body: Record<string, unknown> = data && typeof data === "object" ? { ...data } : {};
  if (status === 400) {
    const fieldErrors: FieldErrors = {};
    const other: string[] = [];
    for (const [key, value] of Object.entries(body)) {
      const text = textOf(value);
      if (!text) continue;
      if (fields.includes(key)) fieldErrors[key] = text;
      else other.push(text);
    }
    if (other.length > 0 || Object.keys(fieldErrors).length > 0) {
      return { message: other.join(" ") || undefined, fieldErrors };
    }
  }

  console.error(`API answered ${status}`, data);
  return { message: textOf(body.detail) ?? FAILED, fieldErrors: {} };
}

// For ConfirmButton and the like, which show the message of what they catch.
export const toError = (error: unknown): Error => new Error(toFormFailure(error, []).message ?? FAILED);
