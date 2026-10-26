import { type Choice, choiceLabel } from "@/src/api/choices";
import type { MemberShort } from "@/src/api/generated/models";
import type { MembershipRole } from "./membership";
import { formatDay } from "./resume-format";

export interface ITaskAccess {
  meId: number | undefined;
  accountRole: string | undefined;
  // My role in the task's project; undefined when I'm not in it.
  projectRole: MembershipRole | undefined;
}

interface ITaskPeople {
  assignee?: MemberShort | null;
  // Only the card has it, the board's list doesn't.
  author?: MemberShort | null;
}

// API.md: the admin, the project lead, the assignee or the author change a
// task; only the admin and the lead delete it.
export const canEditTask = (task: ITaskPeople, { meId, accountRole, projectRole }: ITaskAccess): boolean =>
  accountRole === "Admin" ||
  projectRole === "Team_Lead" ||
  (meId !== undefined && (task.assignee?.id === meId || task.author?.id === meId));

export const canDeleteTask = ({ accountRole, projectRole }: ITaskAccess): boolean =>
  accountRole === "Admin" || projectRole === "Team_Lead";

export const boardHref = (projectId: number): string => `/account/projects/${projectId}/tasks`;

export const taskHref = (projectId: number | undefined, taskId: number | undefined): string =>
  `/account/projects/${projectId}/tasks/${taskId}`;

// Local "YYYY-MM-DD": due dates are calendar days, compared as strings.
const today = (): string => {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

export const isOverdue = (due: string | null | undefined, status: string | undefined): boolean =>
  typeof due === "string" && status !== "Done" && due < today();

export const formatDue = (due: string | null | undefined, status: string | undefined): string => {
  if (!due) return "";
  return isOverdue(due, status) ? `Срок ${formatDay(due)} — просрочена` : `Срок ${formatDay(due)}`;
};

export const formatLabels = (labels: readonly string[] | undefined): string =>
  (labels ?? []).map((label) => `#${label}`).join(" ");

// Spread around the wheel so neighbours on a card don't look alike.
const LABEL_HUES = [0, 25, 45, 90, 140, 170, 195, 215, 250, 275, 300, 330];

// A label's colour comes from its text: the same for everyone, no storage.
export const labelHue = (label: string): number => {
  let hash = 0;
  for (const char of label.toLowerCase()) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) | 0;
  return LABEL_HUES[Math.abs(hash) % LABEL_HUES.length];
};

const sameLabel = (a: string, b: string): boolean => a.toLocaleLowerCase() === b.toLocaleLowerCase();

// "Backend" typed where the project has "backend" becomes "backend": labels
// are free text, so one spelling per project keeps the filter whole.
export const addLabel = (labels: readonly string[], text: string, known: readonly string[]): string[] => {
  const typed = text.trim();
  if (!typed || labels.some((label) => sameLabel(label, typed))) return [...labels];
  return [...labels, known.find((label) => sameLabel(label, typed)) ?? typed];
};

export const hasLabel = (labels: readonly string[], label: string): boolean => labels.some((item) => sameLabel(item, label));

// Filter options from a generated enum, labelled once choices/ arrives.
export const enumOptions = (values: Record<string, string>, choices: Choice[] | undefined): Choice[] =>
  Object.values(values).map((value) => ({ value, label: choiceLabel(choices, value) }));

const DATE_TIME = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

// Comments and history carry a moment, not a calendar day.
export const formatDateTime = (iso: string | undefined): string => {
  if (!iso) return "";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : DATE_TIME.format(date);
};
