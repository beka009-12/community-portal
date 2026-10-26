import { type FC, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import LoginForm from "./login-sections/LoginForm";
import scss from "./Login.module.scss";

const PERKS = ["Профиль и резюме, которые видят клиенты", "Ваши команды и их состав", "Проекты, роли и статусы"];

// A sketch of the community for the side panel, not real people.
const SKETCH_ROLES = ["Team Lead", "Frontend", "UI/UX"];

const ArrowLeft: FC = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M19 12H5M11 18l-6-6 6-6" />
  </svg>
);

const LEAD = "Введите логин и пароль, которые выдал администратор.";

interface ILoginProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

// Why the member is back here: ?relogin=password after their own password
// change (src/actions/auth.ts), ?relogin=session when the API refused the
// token (RELOGIN_SESSION).
const RELOGIN = new Map([
  ["password", "Пароль изменён. Войдите с новым паролем."],
  ["session", "Сессия закончилась. Войдите снова."],
]);

async function Lead({ searchParams }: ILoginProps) {
  const { relogin } = await searchParams;
  const reason = typeof relogin === "string" ? RELOGIN.get(relogin) : undefined;
  if (!reason) return <p className={scss.lead}>{LEAD}</p>;
  return (
    <p role="status" className={scss.lead}>
      {reason}
    </p>
  );
}

// Guests only: proxy.ts sends a signed-in member to their area instead.
const Login: FC<ILoginProps> = ({ searchParams }) => {
  return (
    <div className={scss.Login}>
      <aside className={scss.panel}>
        <Link href="/" className={scss.brand}>
          <Image src="/brand/motion-logo.svg" alt="" width={253} height={134} unoptimized className={scss.mark} />
          <span className={scss.brandName}>Motion Community</span>
        </Link>

        <div className={scss.panelText}>
          <p className={scss.panelTitle}>Рабочее пространство участников</p>
          <ul className={scss.perks}>
            {PERKS.map((perk) => (
              <li key={perk}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                  <path d="m5 12 5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {perk}
              </li>
            ))}
          </ul>
        </div>

        <div className={scss.stack} aria-hidden="true">
          {SKETCH_ROLES.map((role) => (
            <div key={role} className={scss.member}>
              <span className={scss.avatar} />
              <span className={scss.lines}>
                <span />
                <span />
              </span>
              <span className={scss.role}>{role}</span>
            </div>
          ))}
        </div>
      </aside>

      <main className={scss.main}>
        <div className={scss.topbar}>
          <Link href="/" className={scss.mobileBrand} aria-label="Motion Community — на главную">
            <Image src="/brand/motion-logo.svg" alt="" width={253} height={134} unoptimized className={scss.mark} />
          </Link>
          <Link href="/" className={scss.back}>
            <ArrowLeft />
            На главную
          </Link>
        </div>

        <div className={scss.content}>
          <section className={scss.card} aria-labelledby="login-title">
            <span className={scss.chip}>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
              Только для участников
            </span>
            <h1 id="login-title" className={scss.title}>
              Вход в портал
            </h1>
            <Suspense fallback={<p className={scss.lead}>{LEAD}</p>}>
              <Lead searchParams={searchParams} />
            </Suspense>
            <LoginForm />
          </section>

          <p className={scss.note}>
            Нет логина или забыли пароль? Напишите администратору сообщества — самостоятельной регистрации нет.
          </p>
        </div>
      </main>
    </div>
  );
};

export default Login;
