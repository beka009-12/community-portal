// Picked in one click in a work entry; anything else is typed after «Другое».
// The API stores the position as plain text, so these names are what it gets.
export const WORK_POSITIONS: readonly string[] = [
  "Frontend Developer",
  "Backend Developer",
  "Fullstack Developer",
  "Mobile Developer",
  "UI/UX Designer",
  "QA Engineer",
  "DevOps Engineer",
  "Data Analyst",
  "Project Manager",
  "Product Manager",
  "Team Lead",
];

// Older entries were typed by hand: "backend developer " still finds its preset.
export const findWorkPosition = (name: string): string | null =>
  WORK_POSITIONS.find((preset) => preset.toLowerCase() === name.trim().toLowerCase()) ?? null;
