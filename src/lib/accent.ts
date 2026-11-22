// The portal colours a member can pick, the default first, then round the
// colour wheel. The values are $accents in app/globals.scss, under the same keys.
export const ACCENTS = ["ultramarine", "violet", "raspberry", "orange", "amber", "lime", "teal", "sky"] as const;
export type Accent = (typeof ACCENTS)[number];

export const DEFAULT_ACCENT: Accent = ACCENTS[0];

export const ACCENT_STORAGE_KEY = "mc-accent";

export const isAccent = (value: unknown): value is Accent =>
  typeof value === "string" && (ACCENTS as readonly string[]).includes(value);

// Inlined into <head> after THEME_SCRIPT, for the same reason: no flash of
// the default colour. The default needs no attribute.
export const ACCENT_SCRIPT = `try{var a=localStorage.getItem("${ACCENT_STORAGE_KEY}");if(${JSON.stringify(ACCENTS.slice(1))}.indexOf(a)>-1)document.documentElement.dataset.accent=a}catch(e){}`;
