import { z } from "zod";

export type FieldErrors = Partial<Record<string, string>>;

export type ParseResult<T> = { success: true; data: T } | { success: false; fieldErrors: FieldErrors };

export const requiredText = (min: number, max: number, label: string) =>
  z
    .string({ error: `Заполните поле «${label}»` })
    .trim()
    .min(min, min <= 1 ? `Заполните поле «${label}»` : `Минимум ${min} символа`)
    .max(max, `Не больше ${max} символов`);

export const optionalText = (max: number) => z.string().trim().max(max, `Не больше ${max} символов`);

export const optionalEmail = (max = 254) =>
  optionalText(max).refine(
    (value) => value === "" || z.email().safeParse(value).success,
    "Введите email целиком, например name@mail.com",
  );

// Blank → null: the API clears a nullable URL only when it receives null.
export const nullableUrl = (max = 200) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? null : value),
    z.url("Введите ссылку целиком, с https://").max(max, `Не больше ${max} символов`).nullable(),
  );

// API.md: any file up to 5 MB.
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";

// A file input sends an empty File when nothing is picked.
const pickedFile = (value: unknown) => (value instanceof File && value.size > 0 ? value : undefined);

const imageFile = z
  .instanceof(File)
  .refine((file) => IMAGE_ACCEPT.split(",").includes(file.type), "Нужна картинка в JPG, PNG или WebP")
  .refine((file) => file.size <= MAX_FILE_BYTES, "Файл больше 5 МБ");

// Nothing picked → undefined: the API keeps the current image.
export const optionalImage = z.preprocess(pickedFile, imageFile.optional());

export function parseForm<S extends z.ZodType>(schema: S, formData: FormData): ParseResult<z.infer<S>> {
  const result = schema.safeParse(Object.fromEntries(formData));
  if (result.success) return { success: true, data: result.data };
  const flat = z.flattenError(result.error).fieldErrors as Record<string, string[] | undefined>;
  const fieldErrors: FieldErrors = {};
  for (const [key, messages] of Object.entries(flat)) {
    if (messages?.[0]) fieldErrors[key] = messages[0];
  }
  return { success: false, fieldErrors };
}
