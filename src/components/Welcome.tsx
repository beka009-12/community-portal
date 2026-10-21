import type { FC, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { MOCK_STATS, type Stats } from "@/src/data/stats";
import { plural } from "@/src/lib/plural";
import ThemeSwitcher from "@/src/ui/ThemeSwitcher";
import scss from "./Welcome.module.scss";

const CLIENT_SITE_URL = process.env.CLIENT_SITE_URL ?? "/";

const clientSiteHost = (): string | null => {
  try {
    return new URL(CLIENT_SITE_URL).host;
  } catch {
    return null;
  }
};

interface IIconProps {
  size?: number;
  children: ReactNode;
}

const Icon: FC<IIconProps> = ({ size = 18, children }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const ArrowRight: FC = () => (
  <Icon>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);

// Leads to the other site.
const ArrowOut: FC = () => (
  <Icon>
    <path d="M7 17 17 7M8 7h9v9" />
  </Icon>
);

const Check: FC = () => (
  <svg
    className={scss.check}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    aria-hidden="true"
  >
    <path d="m5 12 5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const statRows = (stats: Stats) => [
  {
    value: stats.members_count,
    label: plural(stats.members_count, "участник", "участника", "участников"),
  },
  {
    value: stats.teams_count,
    label: plural(stats.teams_count, "команда", "команды", "команд"),
  },
  {
    value: stats.projects_count,
    label: plural(stats.projects_count, "проект", "проекта", "проектов"),
  },
  {
    value: stats.companies_count,
    label: plural(
      stats.companies_count,
      "компания-клиент",
      "компании-клиента",
      "компаний-клиентов",
    ),
  },
];

const MEMBER_PERKS = [
  "заполнить профиль и резюме — он появится на витрине",
  "видеть свои команды и состав",
  "работать над проектами, а тимлидам — управлять ими",
];

const CLIENT_PERKS = [
  "портфолио проектов сообщества",
  "участники и их специализации",
  "форма заявки на ваш проект",
];

const FEATURES = [
  {
    title: "Личный кабинет",
    text: "Профиль, опыт работы, образование, языки и сертификаты — одно резюме, которое видят клиенты.",
    icon: (
      <>
        <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
        <path d="M14 3v6h6M8 13h8M8 17h5" />
      </>
    ),
  },
  {
    title: "Команды",
    text: "Состав, тимлиды и проекты каждой команды. Тимлид может добавлять участников.",
    icon: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2 20c0-3.6 3-6 7-6s7 2.4 7 6" />
        <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.4.6 4 2.6 4 6" />
      </>
    ),
  },
  {
    title: "Проекты",
    text: "Статусы, категории, демо и GitHub. Тимлид проекта сам обновляет его карточку.",
    icon: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
  },
  {
    title: "Администрирование",
    text: "Для админа: выдача логинов, команды, проекты и заявки клиентов от «новой» до «принятой».",
    icon: (
      <>
        <path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
];

const STEPS = [
  {
    title: "Получите логин",
    text: "Администратор Motion Community создаёт вам аккаунт и передаёт логин и пароль.",
  },
  {
    title: "Заполните профиль",
    text: "Имя, «о себе» и навыки — и профиль станет активным и попадёт в публичную витрину.",
  },
  {
    title: "Работайте в команде",
    text: "Вас добавят в команду и проекты — всё видно в личном кабинете.",
  },
];

// Shown to guests only: proxy.ts sends a signed-in member straight to work.
const Welcome: FC = () => {
  const host = clientSiteHost();

  return (
    <div className={scss.Welcome}>
      <header className={scss.header}>
        <div className={`${scss.wrap} ${scss.headerRow}`}>
          <Link href="/" className={scss.brand}>
            <Image
              src="/brand/motion-logo.svg"
              alt=""
              width={253}
              height={134}
              unoptimized
              className={scss.mark}
            />
            <span className={scss.brandName}>Motion Community</span>
            <span className={scss.brandChip}>портал участников</span>
          </Link>
          <nav className={scss.nav} aria-label="Основное меню">
            <a href="#client" className={scss.navLink}>
              Я клиент
              <ArrowOut />
            </a>
            <Link href="/login" className={scss.navLogin}>
              Войти
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className={`${scss.wrap} ${scss.hero}`}>
          <div className={scss.heroText}>
            <span className={scss.badge}>
              <span className={scss.dot} aria-hidden="true" />
              Внутренний сайт сообщества Motion IT
            </span>
            <h1 className={scss.title}>
              Рабочее пространство участников Motion&nbsp;Community
            </h1>
            <p className={scss.lead}>
              Здесь разработчики и дизайнеры сообщества ведут свой профиль и
              резюме, собираются в команды и вместе делают проекты. Сайт
              закрытый: вход по логину, который выдаёт администратор.
            </p>
            <div className={scss.actions}>
              <Link href="/login" className={scss.primary}>
                Войти как участник
                <ArrowRight />
              </Link>
              <a href="#client" className={scss.secondary}>
                Подробнее о нас
                <ArrowOut />
              </a>
            </div>
          </div>

          <div className={scss.preview} aria-hidden="true">
            <div className={scss.previewGlow} />
            <div className={scss.previewCard}>
              <div className={scss.previewHead}>
                <div className={scss.previewAvatar} />
                <div className={scss.previewLines}>
                  <span className={scss.lineDark} style={{ width: "60%" }} />
                  <span className={scss.lineLight} style={{ width: "40%" }} />
                </div>
                <span className={scss.active}>Active</span>
              </div>
              <div className={scss.previewTags}>
                {["Опыт работы", "Образование", "Языки", "Сертификаты"].map(
                  (tag) => (
                    <span key={tag}>{tag}</span>
                  ),
                )}
              </div>
              <div className={scss.previewList}>
                <span className={scss.previewCaption}>Команды и проекты</span>
                <div className={scss.previewRow}>
                  <span className={scss.lineDark} style={{ width: "45%" }} />
                  <span className={scss.roleLead}>Team Lead</span>
                </div>
                <div className={scss.previewRow}>
                  <span className={scss.lineDark} style={{ width: "55%" }} />
                  <span className={scss.roleMember}>Member</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={scss.wrap} aria-label="Сообщество в цифрах">
          <dl className={scss.stats}>
            {statRows(MOCK_STATS).map((row) => (
              <div key={row.label} className={scss.stat}>
                <dt className={scss.statLabel}>{row.label}</dt>
                <dd className={scss.statValue}>
                  {row.value.toLocaleString("ru-RU")}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={`${scss.wrap} ${scss.section}`}>
          <h2 className={scss.heading}>Кто вы?</h2>
          <div className={scss.audience}>
            <article className={scss.memberCard}>
              <span className={scss.cardIcon}>
                <Icon size={24}>
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
                </Icon>
              </span>
              <h3 className={scss.cardTitle}>Я участник сообщества</h3>
              <p>
                Это ваш сайт. Войдите по логину и паролю от администратора,
                чтобы:
              </p>
              <ul className={scss.perks}>
                {MEMBER_PERKS.map((perk) => (
                  <li key={perk}>
                    <Check />
                    {perk}
                  </li>
                ))}
              </ul>
              <Link href="/login" className={scss.cardButton}>
                Войти в портал
              </Link>
              <p className={scss.cardNote}>
                Нет логина? Напишите администратору сообщества — самостоятельная
                регистрация не предусмотрена.
              </p>
            </article>

            <article id="client" className={scss.clientCard}>
              <span className={scss.cardIcon}>
                <Icon size={24}>
                  <rect x="3" y="7" width="18" height="13" rx="2" />
                  <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
                </Icon>
              </span>
              <h3 className={scss.cardTitle}>Я клиент / ищу команду</h3>
              <p>
                Вы попали на внутренний сайт для участников. Всё, что нужно
                клиенту, — на нашем клиентском сайте:
              </p>
              <ul className={scss.perks}>
                {CLIENT_PERKS.map((perk) => (
                  <li key={perk}>
                    <Check />
                    {perk}
                  </li>
                ))}
              </ul>
              <a href={CLIENT_SITE_URL} className={scss.cardButton}>
                Перейти на сайт для клиентов
                <ArrowOut />
              </a>
              {host && <p className={scss.cardNote}>Откроется {host}</p>}
            </article>
          </div>
        </section>

        <section className={`${scss.wrap} ${scss.section}`}>
          <div className={scss.headingRow}>
            <h2 className={scss.heading}>Что внутри портала</h2>
            <p className={scss.muted}>
              Доступно после входа. Что именно вы увидите, зависит от вашей
              роли.
            </p>
          </div>
          <div className={scss.features}>
            {FEATURES.map((feature) => (
              <article key={feature.title} className={scss.feature}>
                <span className={scss.featureIcon}>
                  <Icon size={28}>{feature.icon}</Icon>
                </span>
                <h3 className={scss.featureTitle}>{feature.title}</h3>
                <p className={scss.muted}>{feature.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={`${scss.wrap} ${scss.section}`}>
          <h2 className={scss.heading}>Как стать участником портала</h2>
          <ol className={scss.steps}>
            {STEPS.map((step, index) => (
              <li key={step.title} className={scss.step}>
                <span className={scss.stepNumber}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className={scss.featureTitle}>{step.title}</h3>
                <p className={scss.muted}>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={`${scss.wrap} ${scss.section}`}>
          <div className={scss.banner}>
            <div className={scss.bannerText}>
              <h2 className={scss.bannerTitle}>
                Нужна команда для вашего проекта?
              </h2>
              <p>
                На клиентском сайте — наши проекты, участники и форма заявки. Мы
                рассмотрим её и свяжемся с вами.
              </p>
            </div>
            <a href={CLIENT_SITE_URL} className={scss.bannerButton}>
              Перейти на сайт для клиентов
              <ArrowOut />
            </a>
          </div>
        </section>
      </main>

      <footer className={`${scss.wrap} ${scss.footer}`}>
        <div className={scss.footerRow}>
          <span>© 2026 Motion Community · Motion IT Club, Бишкек</span>
          <div className={scss.footerLinks}>
            <a href={CLIENT_SITE_URL}>Сайт для клиентов</a>
            <Link href="/login">Войти</Link>
          </div>
          <ThemeSwitcher />
        </div>
      </footer>
    </div>
  );
};

export default Welcome;
