"use client";

import { type FC, useState } from "react";
import form from "@/src/ui/form/form.module.scss";
import scss from "../Admin.module.scss";

interface ICredentialsProps {
  username: string;
  password: string;
}

// Shown once, right after the password is set: the API never returns it.
const Credentials: FC<ICredentialsProps> = ({ username, password }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Логин: ${username}\nПароль: ${password}`);
      setCopied(true);
    } catch (error) {
      console.error("Clipboard write failed", error);
    }
  };

  return (
    <div className={`${form.notice} ${scss.credentials}`} role="status">
      <dl>
        <dt>Логин</dt>
        <dd>{username}</dd>
        <dt>Пароль</dt>
        <dd>{password}</dd>
      </dl>
      <p>Передайте их участнику: пароль больше нигде не показывается.</p>
      <button type="button" className={form.smallButton} onClick={() => void copy()}>
        {copied ? "Скопировано" : "Скопировать"}
      </button>
    </div>
  );
};

export default Credentials;
