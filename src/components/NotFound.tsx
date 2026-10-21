import type { FC } from "react";
import Image from "next/image";
import Link from "next/link";
import BackButton from "./not-found-sections/BackButton";
import PathCode from "./not-found-sections/PathCode";
import scss from "./NotFound.module.scss";

// Any unknown address. "/" works for everyone: proxy.ts sends a signed-in
// member on to their own area.
const NotFound: FC = () => {
  return (
    <div className={scss.NotFound}>
      <header className={scss.header}>
        <Link href="/" className={scss.brand}>
          <Image src="/brand/motion-logo.svg" alt="" width={253} height={134} unoptimized className={scss.mark} />
          <span className={scss.brandName}>Motion Community</span>
        </Link>
      </header>

      <main className={scss.main}>
        <PathCode />
        <div className={scss.text}>
          <h1 className={scss.title}>
            <span className={scss.srOnly}>Ошибка 404. </span>
            Такой страницы нет
          </h1>
          <p className={scss.lead}>
            Возможно, ссылка устарела или в адресе опечатка. Вернитесь назад или начните с главной.
          </p>
          <div className={scss.actions}>
            <Link href="/" className={scss.primary}>
              На главную
            </Link>
            <BackButton className={scss.secondary} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default NotFound;
