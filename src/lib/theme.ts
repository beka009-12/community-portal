export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_STORAGE_KEY = "mc-theme";

export const isTheme = (value: unknown): value is Theme =>
  typeof value === "string" && (THEMES as readonly string[]).includes(value);

// Inlined into <head>: runs before the first paint, so someone on the dark
// theme never sees a flash of the light page. Light is the default and needs
// no attribute. Storage can throw (private mode, blocked site data).
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="dark"||t==="system")document.documentElement.dataset.theme=t}catch(e){}`;
