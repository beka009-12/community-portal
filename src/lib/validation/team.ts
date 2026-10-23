import { z } from "zod";
import { optionalImage, optionalText, parseForm, requiredText } from "./form";

// POST teams/ and PATCH teams/{id}/, Admin only.
const teamSchema = z.object({
  name: requiredText(1, 255, "Название"),
  description: optionalText(5000),
  image: optionalImage,
});

export type TeamValues = z.infer<typeof teamSchema>;
export const TEAM_FIELDS = ["name", "description", "image"] as const;

export const parseTeam = (formData: FormData) => parseForm(teamSchema, formData);
