import type { FC } from "react";
import scss from "./Kit.module.scss";

export type TagTone = "plain" | "soft" | "accent" | "quiet" | "danger";

const TONE_CLASS: Record<TagTone, string> = {
  plain: "",
  soft: scss.tagSoft,
  accent: scss.tagAccent,
  quiet: scss.tagQuiet,
  danger: scss.tagDanger,
};

interface ITagProps {
  text: string;
  tone?: TagTone;
  className?: string;
}

const Tag: FC<ITagProps> = ({ text, tone = "plain", className = "" }) => (
  <span className={`${scss.tag} ${TONE_CLASS[tone]} ${className}`}>{text}</span>
);

export default Tag;
