import type { FC } from "react";
import { plural } from "@/src/lib/plural";
import scss from "./form.module.scss";

interface ICharCountProps {
  // Point the field's aria-describedby at it.
  id: string;
  length: number;
  max: number;
}

// Under a text field with a limit. maxLength stops typing past it, but a text
// saved before the limit came in can already be longer: then it says by how much.
const CharCount: FC<ICharCountProps> = ({ id, length, max }) => {
  const over = length - max;
  return (
    <p id={id} className={`${scss.count} ${over > 0 ? scss.countOver : ""}`}>
      {over > 0 ? `Сократите на ${over} ${plural(over, "символ", "символа", "символов")} · ` : ""}
      {length} / {max}
    </p>
  );
};

export default CharCount;
