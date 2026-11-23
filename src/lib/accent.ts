// The portal colours a member can pick, the default first, then round the
// colour wheel. The values are $accents in app/globals.scss, under the same keys.
export const ACCENTS = ["ultramarine", "violet", "raspberry", "orange", "amber", "lime", "teal", "sky"] as const;
export type Accent = (typeof ACCENTS)[number];

export const DEFAULT_ACCENT: Accent = ACCENTS[0];

export const ACCENT_STORAGE_KEY = "mc-accent";

export const isAccent = (value: unknown): value is Accent =>
  typeof value === "string" && (ACCENTS as readonly string[]).includes(value);

// The tab icon in the member's colour, one file per set in public/favicon.
// The <head> script creates the <link> outside React, so hydration can't
// reset it to the default before the picker changes it.
export const FAVICON_ID = "mc-favicon";
export const faviconHref = (accent: Accent): string => `/favicon/${accent}.svg`;

// Inlined into <head> after THEME_SCRIPT, for the same reason: no flash of
// the default colour. The default needs no attribute.
export const ACCENT_SCRIPT = `var a="${DEFAULT_ACCENT}";try{var s=localStorage.getItem("${ACCENT_STORAGE_KEY}");if(${JSON.stringify(ACCENTS)}.indexOf(s)>-1)a=s}catch(e){}if(a!=="${DEFAULT_ACCENT}")document.documentElement.dataset.accent=a;var l=document.createElement("link");l.id="${FAVICON_ID}";l.rel="icon";l.type="image/svg+xml";l.href="/favicon/"+a+".svg";document.head.appendChild(l);`;
