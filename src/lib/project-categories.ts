import type { ISelectOption } from "@/src/ui/Select";

// The API stores the category as plain text, and the public site filters
// projects by it and shows it as the type: the names match its services.
export const PROJECT_CATEGORIES: readonly string[] = [
  "Сайты и лендинги",
  "Веб-системы",
  "Telegram-боты",
  "AI-интеграции",
  "Мобильные приложения",
];

// A project typed by hand before the list keeps its category until it's
// changed, so saving other fields doesn't fail on it.
export const categoryOptions = (current: string | undefined): ISelectOption[] => {
  const names = current && !PROJECT_CATEGORIES.includes(current) ? [...PROJECT_CATEGORIES, current] : PROJECT_CATEGORIES;
  return names.map((name) => ({ value: name, label: name }));
};
