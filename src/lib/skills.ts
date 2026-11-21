// The skills members list most often, one click each; anything else is typed in.
export const SKILL_PRESETS: readonly string[] = [
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Vue.js",
  "HTML/CSS",
  "Tailwind CSS",
  "Node.js",
  "Python",
  "Django",
  "FastAPI",
  "Go",
  "Java",
  "PHP",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Redis",
  "Docker",
  "Git",
  "REST API",
  "GraphQL",
  "React Native",
  "Flutter",
  "Swift",
  "Kotlin",
  "Figma",
  "UI/UX",
  "Postman",
  "Selenium",
  "Linux",
  "AWS",
];

export const MAX_SKILL_LENGTH = 50;

const sameSkill = (a: string, b: string): boolean => a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();

export const hasSkill = (skills: readonly string[], skill: string): boolean => skills.some((item) => sameSkill(item, skill));

// A typed skill takes a preset's spelling ("react" → "React"); repeats are dropped.
export const addSkill = (skills: readonly string[], text: string): string[] => {
  const typed = text.trim();
  if (!typed || hasSkill(skills, typed)) return [...skills];
  return [...skills, SKILL_PRESETS.find((preset) => sameSkill(preset, typed)) ?? typed];
};

// The API keeps skills as one string: "React, TypeScript, Figma".
export const parseSkills = (text: string | null | undefined): string[] =>
  (text ?? "").split(",").reduce<string[]>(addSkill, []);

export const joinSkills = (skills: readonly string[]): string => skills.join(", ");
