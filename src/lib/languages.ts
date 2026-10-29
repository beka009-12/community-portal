import CN from "country-flag-icons/string/3x2/CN";
import DE from "country-flag-icons/string/3x2/DE";
import ES from "country-flag-icons/string/3x2/ES";
import FR from "country-flag-icons/string/3x2/FR";
import GB from "country-flag-icons/string/3x2/GB";
import JP from "country-flag-icons/string/3x2/JP";
import KR from "country-flag-icons/string/3x2/KR";
import KZ from "country-flag-icons/string/3x2/KZ";
import RU from "country-flag-icons/string/3x2/RU";
import SA from "country-flag-icons/string/3x2/SA";
import TR from "country-flag-icons/string/3x2/TR";
import UZ from "country-flag-icons/string/3x2/UZ";

export interface ILanguagePreset {
  name: string;
  // A data: URL, so the flags come with the code and need no requests.
  flag: string;
}

const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// The languages members pick most often, one click each; anything else is
// typed in. Flags are SVG: emoji flags show as two letters on Windows. One
// module per flag, the package's index would bring all 260 of them.
export const LANGUAGE_PRESETS: readonly ILanguagePreset[] = [
  { name: "Казахский", flag: svgUrl(KZ) },
  { name: "Русский", flag: svgUrl(RU) },
  { name: "Английский", flag: svgUrl(GB) },
  { name: "Китайский", flag: svgUrl(CN) },
  { name: "Турецкий", flag: svgUrl(TR) },
  { name: "Немецкий", flag: svgUrl(DE) },
  { name: "Французский", flag: svgUrl(FR) },
  { name: "Испанский", flag: svgUrl(ES) },
  { name: "Корейский", flag: svgUrl(KR) },
  { name: "Японский", flag: svgUrl(JP) },
  { name: "Арабский", flag: svgUrl(SA) },
  { name: "Узбекский", flag: svgUrl(UZ) },
];

export const sameLanguage = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase();

// Older entries were typed by hand: "английский " still finds its flag.
export const findLanguage = (name: string): ILanguagePreset | null =>
  LANGUAGE_PRESETS.find((preset) => sameLanguage(preset.name, name)) ?? null;
