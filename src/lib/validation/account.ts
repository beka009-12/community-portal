import { z } from "zod";
import { MePositionsItem } from "@/src/api/generated/models";
import { IMAGE_ACCEPT, MAX_FILE_BYTES, optionalEmail, optionalText, parseForm, requiredText } from "./form";

const POSITIONS = Object.values(MePositionsItem) as [MePositionsItem, ...MePositionsItem[]];

// PositionsField sends the list comma-joined, in the order picked: the first is the main one.
const positionsSchema = z.preprocess(
  (value) => (typeof value === "string" ? value.split(",").filter(Boolean) : value),
  z.array(z.enum(POSITIONS, "Выберите направление из списка")).min(1, "Выберите хотя бы одно направление"),
);

// PATCH me/. username, role and status aren't fields here: the API ignores them anyway.
const profileSchema = z.object({
  first_name: requiredText(1, 150, "Имя"),
  last_name: requiredText(1, 150, "Фамилия"),
  positions: positionsSchema,
  email: optionalEmail(),
  skills: optionalText(500),
  bio: optionalText(2000),
});

export const PROFILE_LINKS = ["github", "linkedin", "portfolio"] as const;
export type ProfileLink = (typeof PROFILE_LINKS)[number];

interface ILinkRule {
  // Where a bare profile name goes: "beka" → https://github.com/beka.
  profileBase: string | null;
  host: RegExp | null;
  site: string;
}

const LINK_RULES: Record<ProfileLink, ILinkRule> = {
  github: { profileBase: "https://github.com/", host: /(^|\.)github\.com$/i, site: "github.com" },
  linkedin: { profileBase: "https://www.linkedin.com/in/", host: /(^|\.)linkedin\.com$/i, site: "linkedin.com" },
  portfolio: { profileBase: null, host: null, site: "" },
};

const onHost = (url: string, host: RegExp | null): boolean => {
  if (!host) return true;
  try {
    return host.test(new URL(url).hostname);
  } catch {
    // Not a URL at all: z.url() has already said so.
    return true;
  }
};

// Nobody has to type the scheme or the site: "beka", "@beka" and
// "github.com/beka" all become https://github.com/beka. Blank → null.
const linkSchema = ({ profileBase, host, site }: ILinkRule) =>
  z.preprocess(
    (value) => {
      if (typeof value !== "string") return value;
      const text = value.trim().replace(/^@/, "");
      if (!text) return null;
      if (/^https?:\/\//i.test(text)) return text;
      if (profileBase && /^[\w-]+$/.test(text)) return `${profileBase}${text}`;
      return `https://${text}`;
    },
    z
      .url("Не похоже на ссылку: проверьте адрес")
      .max(200, "Не больше 200 символов")
      .refine((url) => onHost(url, host), `Нужна ссылка на ${site}`)
      .nullable(),
  );

// The API checks the rest (common passwords, similarity to the login).
const passwordChangeSchema = z
  .object({
    old_password: z.string().min(1, "Введите текущий пароль"),
    new_password: z.string().min(8, "Минимум 8 символов").max(128, "Не больше 128 символов"),
    new_password_repeat: z.string(),
  })
  .refine((data) => data.new_password === data.new_password_repeat, {
    path: ["new_password_repeat"],
    message: "Пароли не совпадают",
  })
  .transform(({ old_password, new_password }) => ({ old_password, new_password }));

export type ProfileValues = z.infer<typeof profileSchema>;
export const PROFILE_FIELDS = Object.keys(profileSchema.shape) as (keyof ProfileValues)[];

export const parseProfile = (formData: FormData) => parseForm(profileSchema, formData);
export const parseLink = (link: ProfileLink, formData: FormData) =>
  parseForm(z.object({ [link]: linkSchema(LINK_RULES[link]) }), formData);
export const parsePasswordChange = (formData: FormData) => parseForm(passwordChangeSchema, formData);

// The photo is cropped and re-encoded in the browser before upload, so the
// picked file may be bigger than the API's limit: a phone shot often is.
const MAX_AVATAR_SOURCE_BYTES = 4 * MAX_FILE_BYTES;

// null: the photo can go to the editor.
export function avatarError(file: File): string | null {
  if (!IMAGE_ACCEPT.split(",").includes(file.type)) return "Нужна картинка в JPG, PNG или WebP";
  if (file.size > MAX_AVATAR_SOURCE_BYTES) return "Файл больше 20 МБ";
  return null;
}
