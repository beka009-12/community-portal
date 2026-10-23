import { z } from "zod";
import { ProjectDetailStatus } from "@/src/api/generated/models";
import { nullableUrl, optionalImage, parseForm, requiredText } from "./form";

const STATUSES = Object.values(ProjectDetailStatus) as [ProjectDetailStatus, ...ProjectDetailStatus[]];

// What a lead may change on the card. No team_id: the API would let a lead
// move the project out of its team, and that's the admin's call.
const projectSchema = z.object({
  name: requiredText(1, 150, "Название"),
  status: z.enum(STATUSES, "Выберите статус"),
  category: requiredText(1, 150, "Категория"),
  description: requiredText(1, 5000, "Описание"),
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
