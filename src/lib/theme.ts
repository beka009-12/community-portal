export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_STORAGE_KEY = "mc-theme";

export const isTheme = (value: unknown): value is Theme =>
  typeof value === "string" && (THEMES as readonly string[]).includes(value);

// Inlined into <head>: runs before the first paint, so someone on the dark
// theme never sees a flash of the light page. Light is the default and needs
// no attribute. Storage can throw (private mode, blocked site data).
// "system" was a third choice until 2026-11-23: it turns, once, into the
// theme the OS has right now and is saved as that.
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="system"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";localStorage.setItem("${THEME_STORAGE_KEY}",t)}if(t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
