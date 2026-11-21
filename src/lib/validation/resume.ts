import { z } from "zod";
import { LanguageLevel, WorkExperienceWorkingFormat } from "@/src/api/generated/models";
import { MAX_FILE_BYTES, optionalImage, optionalText, parseForm, requiredText } from "./form";

const FIRST_YEAR = 1950;
const LAST_YEAR = new Date().getFullYear() + 10;
const BEFORE_START = "Окончание не может быть раньше начала";

const enumValues = <T extends string>(values: Record<string, T>) => Object.values(values) as [T, ...T[]];

const requiredDate = z.iso.date("Укажите дату");
// Blank or absent → null.
const optionalDate = z.preprocess(
  (value) => (value === undefined || value === "" ? null : value),
  z.iso.date("Укажите дату").nullable(),
);

const year = z.coerce
  .number({ error: "Укажите год" })
  .int("Укажите год")
  .min(FIRST_YEAR, `Не раньше ${FIRST_YEAR}`)
  .max(LAST_YEAR, `Не позже ${LAST_YEAR}`);
// Blank, or absent while the input is disabled, → null.
const optionalYear = z.preprocess((value) => (value === undefined || value === "" ? null : value), year.nullable());

const blankToUndefined = (value: unknown) => (value === "" ? undefined : value);

// "YYYY-MM-DD" strings and plain years both compare correctly.
const notBefore = <T extends string | number>(start: T, end: T | null) => end === null || end >= start;

const PICK_POSITION = "Выберите должность или впишите свою";

const workSchema = z
  .object({
    // A pick from the list, or the name typed after «Другое».
    position: z.string({ error: PICK_POSITION }).trim().min(1, PICK_POSITION).max(150, "Не больше 150 символов"),
    company: requiredText(1, 150, "Компания"),
    start_date: requiredDate,
    end_date: optionalDate,
    // The API won't take a blank format and falls back to "office" without one.
    working_format: z.preprocess(blankToUndefined, z.enum(enumValues(WorkExperienceWorkingFormat), "Выберите формат")),
    achievements: optionalText(2000),
  })
  .refine((data) => notBefore(data.start_date, data.end_date), { path: ["end_date"], message: BEFORE_START });

const educationSchema = z
  .object({
    institution: requiredText(1, 150, "Учебное заведение"),
    specialization: requiredText(1, 150, "Специализация"),
    start_year: year,
    // An unticked checkbox isn't sent at all.
    studying_now: z.preprocess((value) => value === "on", z.boolean()),
    end_year: optionalYear,
    description: optionalText(2000),
  })
  // The API keeps an end year next to studying_now: drop it here.
  .transform((data) => (data.studying_now ? { ...data, end_year: null } : data))
  .refine((data) => notBefore(data.start_year, data.end_year), { path: ["end_year"], message: BEFORE_START });

const PICK_LANGUAGE = "Выберите язык или впишите свой";

const languageSchema = z.object({
  // A pick of a tile, or the name typed after «Другой».
  name: z.string({ error: PICK_LANGUAGE }).trim().min(1, PICK_LANGUAGE).max(150, "Не больше 150 символов"),
  // Without one the API quietly saves A1.
  level: z.preprocess(blankToUndefined, z.enum(enumValues(LanguageLevel), "Выберите уровень")),
});

const certificateFields = {
  title: requiredText(1, 150, "Название"),
  organization: requiredText(1, 150, "Организация"),
  issue_date: requiredDate,
  description: optionalText(2000),
};

// The API creates a certificate only with its image; an edit keeps the old one.
const newCertificateSchema = z.object({
  ...certificateFields,
  image: optionalImage.refine((file) => file !== undefined, "Прикрепите фото сертификата"),
});
const certificateEditSchema = z.object({ ...certificateFields, image: optionalImage });

export type WorkValues = z.infer<typeof workSchema>;
export type EducationValues = z.infer<typeof educationSchema>;
export type LanguageValues = z.infer<typeof languageSchema>;
export type CertificateValues = z.infer<typeof certificateEditSchema>;

export const WORK_FIELDS = ["position", "company", "start_date", "end_date", "working_format", "achievements"] as const;
export const EDUCATION_FIELDS = [
  "institution",
  "specialization",
  "start_year",
  "end_year",
  "studying_now",
  "description",
] as const;
export const LANGUAGE_FIELDS = ["name", "level"] as const;
export const CERTIFICATE_FIELDS = ["title", "organization", "issue_date", "description", "image"] as const;

export const parseWork = (formData: FormData) => parseForm(workSchema, formData);
export const parseEducation = (formData: FormData) => parseForm(educationSchema, formData);
export const parseLanguage = (formData: FormData) => parseForm(languageSchema, formData);
export const parseCertificate = (formData: FormData, isNew: boolean) =>
  parseForm(isNew ? newCertificateSchema : certificateEditSchema, formData);

export const RESUME_ACCEPT = ".pdf,.doc,.docx";
export const YEAR_RANGE = { min: FIRST_YEAR, max: LAST_YEAR };

// null: the file can go to the API.
export function resumeFileError(file: File): string | null {
  if (!/\.(pdf|docx?)$/i.test(file.name)) return "Нужен файл PDF, DOC или DOCX";
  if (file.size > MAX_FILE_BYTES) return "Файл больше 5 МБ";
  return null;
}
