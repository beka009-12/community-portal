import { z } from "zod";
import { TaskDetailPriority, TaskDetailStatus, TaskDetailType } from "@/src/api/generated/models";
import { MAX_FILE_BYTES, optionalText, parseForm, requiredText } from "./form";

const STATUSES = Object.values(TaskDetailStatus) as [TaskDetailStatus, ...TaskDetailStatus[]];
const PRIORITIES = Object.values(TaskDetailPriority) as [TaskDetailPriority, ...TaskDetailPriority[]];
const TYPES = Object.values(TaskDetailType) as [TaskDetailType, ...TaskDetailType[]];

export const MAX_LABELS = 10;
export const MAX_LABEL_LENGTH = 50;

// Blank → null: no assignee, no due date.
const blankToNull = (value: unknown) => (value === "" ? null : value);

const taskSchema = z.object({
  title: requiredText(1, 255, "Название"),
  description: optionalText(10_000),
  status: z.enum(STATUSES, "Выберите статус"),
  priority: z.enum(PRIORITIES, "Выберите приоритет"),
  type: z.enum(TYPES, "Выберите тип"),
  assignee_id: z.preprocess(blankToNull, z.coerce.number("Выберите исполнителя").int().positive().nullable()),
  due_date: z.preprocess(blankToNull, z.iso.date("Укажите дату").nullable()),
  // LabelsField sends them comma-joined: a label can't hold a comma (API.md).
  labels: z.preprocess(
    (value) => (typeof value === "string" && value !== "" ? value.split(",") : []),
    z
      .array(z.string().trim().min(1).max(MAX_LABEL_LENGTH, `Метка не длиннее ${MAX_LABEL_LENGTH} символов`))
      .max(MAX_LABELS, `Не больше ${MAX_LABELS} меток`),
  ),
});

export type TaskValues = z.infer<typeof taskSchema>;
export const TASK_FIELDS = ["title", "description", "status", "priority", "type", "assignee_id", "due_date", "labels"] as const;

export const parseTask = (formData: FormData) => parseForm(taskSchema, formData);

export const COMMENT_MAX = 5000;

const commentSchema = z.object({ text: requiredText(1, COMMENT_MAX, "Комментарий") });

export const parseComment = (formData: FormData) => parseForm(commentSchema, formData);

// API.md: these formats, up to 5 MB.
const ATTACHMENT_EXTENSIONS = ["png", "jpg", "jpeg", "gif", "webp", "pdf", "doc", "docx", "xls", "xlsx", "txt", "zip"];
const IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "gif", "webp"]);
export const ATTACHMENT_ACCEPT = ATTACHMENT_EXTENSIONS.map((extension) => `.${extension}`).join(",");

const extensionOf = (name: string): string => name.split(".").pop()?.toLowerCase() ?? "";

export const isImageName = (name: string): boolean => IMAGE_EXTENSIONS.has(extensionOf(name));

export const IMAGE_ACCEPT = [...IMAGE_EXTENSIONS].map((extension) => `.${extension}`).join(",");

// «photo_1.jpeg» → «photo_1»: a photo is shown by its name, not its format.
export const withoutExtension = (name: string): string => name.replace(/\.[^.]+$/, "") || name;

export function attachmentError(file: File): string | null {
  if (!ATTACHMENT_EXTENSIONS.includes(extensionOf(file.name))) return "Подходят картинки, PDF, Word, Excel, TXT и ZIP";
  if (file.size > MAX_FILE_BYTES) return "Файл больше 5 МБ";
  return null;
}
