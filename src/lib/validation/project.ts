import { z } from "zod";
import { ProjectDetailStatus } from "@/src/api/generated/models";
import { nullableUrl, optionalImage, parseForm, requiredText } from "./form";

const STATUSES = Object.values(ProjectDetailStatus) as [ProjectDetailStatus, ...ProjectDetailStatus[]];

// The API takes more; the card reads best short, so the form holds it to this for now.
export const PROJECT_DESCRIPTION_MAX = 500;

// What a lead may change on the card. No team_id: the API would let a lead
// move the project out of its team, and that's the admin's call.
const projectSchema = z.object({
  name: requiredText(1, 150, "Название"),
  status: z.enum(STATUSES, "Выберите статус"),
  // From the list, or the old hand-typed one the form keeps (see project-categories).
  category: z.string("Выберите категорию").trim().min(1, "Выберите категорию").max(150, "Не больше 150 символов"),
  description: requiredText(1, PROJECT_DESCRIPTION_MAX, "Описание"),
  demo_url: nullableUrl(),
  github_url: nullableUrl(),
  image: optionalImage,
});

// The admin also picks the team. Blank → null: the project has no team.
const adminProjectSchema = projectSchema.extend({
  team_id: z.preprocess((value) => (value === "" ? null : value), z.coerce.number("Выберите команду").int().positive().nullable()),
});

export type ProjectValues = z.infer<typeof projectSchema> & { team_id?: number | null };
export const PROJECT_FIELDS = ["name", "status", "category", "description", "demo_url", "github_url", "image"] as const;
export const ADMIN_PROJECT_FIELDS = [...PROJECT_FIELDS, "team_id"] as const;

export const parseProject = (formData: FormData) => parseForm(projectSchema, formData);
export const parseAdminProject = (formData: FormData) => parseForm(adminProjectSchema, formData);
