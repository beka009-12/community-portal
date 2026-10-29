import type { FC } from "react";
import Image from "next/image";
import { findLanguage } from "@/src/lib/languages";
import scss from "./LanguageFlag.module.scss";

interface ILanguageFlagProps {
  name: string;
}

// Next to the language's name, so it says nothing on its own: alt="".
// A language typed by hand has no flag.
const LanguageFlag: FC<ILanguageFlagProps> = ({ name }) => {
  const preset = findLanguage(name);
  if (!preset) return null;
  return <Image src={preset.flag} alt="" width={24} height={16} unoptimized className={scss.LanguageFlag} />;
};

export default LanguageFlag;
