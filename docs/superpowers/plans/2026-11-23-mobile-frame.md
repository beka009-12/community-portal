# Мобильный каркас (этап 1) — план

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ниже 768px у кабинета и админки — верхняя панель, нижнее меню, шторка «Меню» и плавающий переключатель для админа; от 768px — боковой рельс. Плюс блок «Аккаунт», настройки и общие правила (рамка, пилюли, модалки, плашка сохранения).

**Architecture:** Новые клиентские компоненты каркаса в `src/components/portal/` монтируются в `PortalShell` рядом с рельсом и прячутся CSS-ом по ширине. Высоты панелей — CSS-переменные на `:root`, ими пользуются контент, плашка сохранения, тост и переключатель. Остальное — правки существующих компонентов.

**Tech Stack:** Next.js 16 (App Router, Cache Components), React 19, TypeScript strict, SCSS-модули, React Query (orval).

**Spec:** `docs/superpowers/specs/2026-11-23-mobile-frame-design.md`

## Global Constraints

- Тестового раннера нет. Проверка каждой задачи: `npx tsc --noEmit -p .` + `npx eslint <изменённые файлы>` + Chrome на `localhost:3000`, светлая и тёмная тема, ширины 360, 390, 767, 768, 1440 (узкие — iframe фиксированной ширины, как в прошлый раз).
- Живой API (https://motion.kassi.space): ничего не сохранять, не удалять, не выходить из аккаунта в браузере — модалки подтверждения проверять до кнопки и закрывать «Отмена».
- Границы: `$nav: 768px` (каркас ↔ рельс, новая), `$split: 960px` (раскладка контента, как есть), `$phone: 600px` (модалка-шторка, как есть). Мобильный каркас — `max-width: $nav - 1`.
- Цвета только токенами из `app/globals.scss`; `-webkit-` перед стандартным свойством (Lightning CSS); hover только под `@media (hover: hover)`; движение под `prefers-reduced-motion: no-preference`, иначе без сдвига.
- Тексты интерфейса — дословно из спеки.
- Файлы компонентов — PascalCase, как в проекте; хелперы в `src/lib/` — kebab-case.
- Каждая задача — один коммит, английский, Conventional Commits, в конце `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Не коммитить `bun.lock`, `src/api/index.ts`, `src/api/mock-tasks.ts`. Не пушить без просьбы.

## Review Focus

- Ширина ровно 767 и 768 → ровно одна навигация: на 767 панели без рельса, на 768 рельс без панелей (задача 1).
- Плавающая кнопка: короткий тап открывает меню, перетаскивание его не открывает; бросок около центра экрана прилипает к углу той четверти, где отпустили; угол переживает перезагрузку; с заблокированным `localStorage` кнопка работает в углу по умолчанию (задача 4).
- Телефон с видимой плашкой «Сохранить»: кнопка-переключатель в нижнем углу, тост и плашка не перекрывают друг друга и нижнее меню (задачи 4, 8).
- Шторка «Меню» и меню переключателя: открываются с клавиатуры, Esc закрывает, фокус возвращается на кнопку, переход по ссылке закрывает (задачи 3, 4).
- Фильтр-пилюли с выбранной пилюлей за правым краем → при открытии она прокручена в видимую область, страница по вертикали не прыгает (задача 6).

---

### Task 1: Граница 768, верхняя панель и нижнее меню

**Files:**
- Modify: `src/styles/_portal.scss` (добавить `$nav: 768px`), `app/globals.scss`, `app/layout.tsx`
- Modify: `src/components/dashboard/nav-sections.tsx`
- Create: `src/components/portal/MobileTopBar.tsx`, `src/components/portal/BottomNav.tsx`, `src/components/portal/MobileNav.module.scss`
- Modify: `src/components/portal/PortalShell.tsx`, `PortalShell.module.scss`, `PortalRail.tsx`, `PortalAccount.tsx`, `src/components/portal/PortalHeader.tsx`, `Kit.module.scss`

**Interfaces:**
- Produces: `$nav` в `_portal.scss`; CSS-переменные на `:root`: `--top-bar` (`calc(56px + env(safe-area-inset-top))` ниже `$nav`, иначе `0px`), `--bottom-nav` (`calc(64px + env(safe-area-inset-bottom))` ниже `$nav`, иначе `0px`), `--save-bar: 0px` (поднимает задача 8).
- Produces: в `nav-sections.tsx` у каждой области поле `phone: { tabs: DashboardLink[]; menu: DashboardLink[]; corner: DashboardLink }`:
  - account: tabs Главная `/account`, Задачи `/account/tasks`, Проекты `/account/projects`, Команды `/account/teams`; menu Резюме `/account/resume`, Настройки `/account/settings`; corner Уведомления `/account/notifications` (`badge: "unread-notifications"`).
  - admin: tabs Главная `/admin`, Участники `/admin/users`, Команды `/admin/teams`, Проекты `/admin/projects`; menu Настройки `/admin/settings`; corner Заявки `/admin/requests` (`badge: "new-requests"`).
- Produces: `useActiveHref(homeHref: string): (href: string) => boolean` — вынести из `ActiveRailLinks` в `PortalRail.tsx` и экспортировать (дома — точное совпадение, остальное — префикс).
- Produces: `BottomNav` принимает `{ area: DashboardArea }` и держит состояние шторки; кнопка «Меню» — `<button aria-haspopup="dialog" aria-expanded>`.

- [ ] `app/layout.tsx`: `export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" }` (иначе `env(safe-area-*)` всегда 0).
- [ ] `PortalShell.module.scss`: всё, что сейчас включается с `$split` для `.shell`, `.rail`, `.logo`, `.separator`, `.group`, `.activeMark`, подсказок `.item` и `.content`, переводится на `$nav`. Ниже `$nav` `.rail { display: none }`. `.content` ниже `$nav`: `padding-bottom: calc(var(--bottom-nav) + 32px)`. Удалить `.phoneHidden`, и все его использования в `PortalRail.tsx`, `PortalAccount.tsx` (рельс на телефоне больше не виден).
- [ ] `MobileTopBar` (`"use client"`, `{ area }`): липкая сверху, `padding-top: env(safe-area-inset-top)`, высота строки 56px, фон `--surface`, `z-index: 20`; ниже `$nav` видна, иначе `display: none`. Слева ссылка-логотип `MotionLogo` на `homeHref` с `aria-label` как у рельса, в админке после логотипа пилюля «админка» (стиль `.crumbChip` из Kit). Справа круглая ссылка 44px на `phone.corner` с бейджем (переиспользовать `COUNTED`/`RailLink`-логику бейджа и `aria-label` с числом) и аватар 36px (`RowAvatar` с фото/инициалами из `useMeRead`) на `/account/profile`, `aria-label="Профиль"`. Активная (по `useActiveHref`) — инверсный круг, `aria-current="page"`. Чтение URL — внутри `<Suspense>` с неактивной версией как fallback (как `ActiveRailLinks`).
- [ ] `BottomNav` (`"use client"`, `{ area }`): `<nav aria-label={navLabel}>`, `position: fixed; bottom: 0; inset-inline: 0; z-index: 20`, высота 64px + `padding-bottom: env(safe-area-inset-bottom)`, фон `--surface`, тень `0 -1px 0 var(--line), 0 -8px 24px -16px var(--shadow)`. Пять равных ячеек: 4 ссылки `phone.tabs` + кнопка «Меню» (`MenuIcon`). Ячейка — иконка в пилюле 56×32 и подпись 12px. Текущая: пилюля `--inverse`, иконка `--on-inverse`, подпись `--text` 600; остальные `--muted` 500. «Меню» текущая, когда открыта страница из `phone.menu`. Шторку подключает задача 3 (пока кнопка просто есть).
- [ ] `PortalShell.tsx`: рендерить `MobileTopBar` до рельса и `BottomNav` после `<main>`.
- [ ] `PortalHeader`: чипу «Motion · кабинет» добавить класс `crumbArea`; в `Kit.module.scss` ниже `$nav` `.crumbArea { display: none }` (ссылка «назад» — `a.crumb` — остаётся).
- [ ] Проверка: tsc, eslint; Chrome `/account` и `/admin` на 360/767 (панели, бейджи, аватар, текущий пункт, контент не уходит под меню) и 768/1440 (только рельс). Обе темы.
- [ ] Commit: `feat(portal): add a top bar and bottom navigation on phones`

### Task 2: Блок «Аккаунт» и подтверждение выхода

**Files:**
- Create: `src/components/account-sections/LogoutButton.tsx`
- Modify: `src/components/Account.tsx`, `src/components/account-sections/PasswordForm.tsx`, `DeleteAccount.tsx`, `src/components/portal/PortalAccount.tsx`, `PortalShell.module.scss`

**Interfaces:**
- Produces: `LogoutButton: FC` (`"use client"`) — кнопка `form.button form.buttonGhost` с `LogoutIcon` и текстом «Выйти»; открывает `Dialog` `size="sm"`, `title="Выйти из аккаунта?"`, текст «На этом устройстве нужно будет войти заново.», действия «Отмена» (ghost) и «Выйти» (`<form action={logout}>`, submit, `aria-busy` пока идёт). Задача 5 ставит её в настройки.

- [ ] `Account.tsx`, секция «Аккаунт»: три `SettingRow` без `description` — «Пароль» → `PasswordForm`, «Выход» → `LogoutButton` (на всех ширинах), «Удаление аккаунта» → `DeleteAccount`. Убрать `PhoneAccountRows` и строку «Админка»; удалить `PhoneAccountRows` из `PortalAccount.tsx` и `.phoneRows` из стилей, если больше не используется (используется ещё `PhoneThemeRow` — его убирает задача 5; удалить стиль там).
- [ ] `PasswordForm`: первым элементом формы в модалке — `<p className={form.hint}>Нужен текущий пароль. После смены придётся войти заново.</p>`.
- [ ] `DeleteAccount`: кнопка «Удалить аккаунт» (`buttonDanger`) открывает `Dialog` `size="sm"`, `title="Удалить аккаунт?"`, текст «Профиль пропадёт с витрины, из команд и проектов. Восстановить его нельзя.», действия «Отмена» и «Удалить навсегда» (`buttonDangerSolid`, «Удаляем…» пока идёт; ошибка — `role="alert"` внутри модалки). Логика удаления и выхода после него — как сейчас. Админу — `<p className={form.hint}>Аккаунт администратора удалить нельзя.</p>`.
- [ ] Проверка: tsc, eslint; Chrome `/account/profile` 360 и 1440: строки без пояснений, обе модалки открываются и закрываются «Отмена»/Esc (ничего не подтверждать), у админа пометка вместо удаления.
- [ ] Commit: `feat(profile): confirm logout and account deletion in dialogs`

### Task 3: Шторка «Меню»

**Files:**
- Create: `src/components/portal/PhoneMenu.tsx`
- Modify: `src/components/portal/BottomNav.tsx`, `MobileNav.module.scss`, `src/ui/ThemeSwitcher.tsx`, `ThemeSwitcher.module.scss`

**Interfaces:**
- Consumes: `NAV_SECTIONS[area].phone.menu` (задача 1).
- Produces: `ThemeSwitcher` получает проп `wide?: boolean`: на всю ширину, две равные половины, подписи «Светлая»/«Тёмная» видны на любой ширине. Задача 5 использует его же.
- Produces: `PhoneMenu: FC<{ area: DashboardArea; open: boolean; onClose: () => void }>`.

- [ ] `PhoneMenu`: `Dialog` `title="Меню"`, `confirmDiscard={false}`. Список ссылок `phone.menu`: строка 56px — иконка, название, `ChevronRightIcon`; текущая с `aria-current="page"`. Клик по ссылке вызывает `onClose`. Под списком подпись «Тема» и `<ThemeSwitcher wide />`. «Выйти» нет.
- [ ] `BottomNav`: кнопка «Меню» открывает `PhoneMenu`; `aria-expanded` отражает состояние; после закрытия фокус на кнопке (нативный `<dialog>` это делает — проверить).
- [ ] Проверка: tsc, eslint; Chrome 360: кабинет — Резюме, Настройки, тема; админка — Настройки, тема; переход закрывает шторку; тема переключается; Esc и крестик закрывают.
- [ ] Commit: `feat(portal): open resume, settings and theme from a phone menu`

### Task 4: Плавающий переключатель админа

**Files:**
- Create: `src/lib/snap-corner.ts`, `src/components/portal/AreaSwitcher.tsx`, `src/components/portal/AreaSwitcher.module.scss`
- Modify: `src/ui/icons.tsx` (добавить `SwapIcon`), `src/components/portal/PortalAccount.tsx`, `AreaToast.module.scss`

**Interfaces:**
- Consumes: `--top-bar`, `--bottom-nav`, `--save-bar` (задачи 1, 8).
- Produces: `export type Corner = "top-left" | "top-right" | "bottom-left" | "bottom-right"`; `cornerAt(x: number, y: number, width: number, height: number): Corner` — четверть экрана, в которой точка (x < width/2 → left, y < height/2 → top); `parseCorner(value: string | null): Corner` — неизвестное → `"bottom-right"`.
- Produces: `AreaSwitcher: FC<{ area: DashboardArea }>`.

- [ ] `SwapIcon`: две встречные стрелки, тот же stroke/размер, что у соседних иконок в `icons.tsx`.
- [ ] `AreaSwitcher` (`"use client"`): после гидрации (`useHydrated`), `position: fixed; z-index: 30`, только ниже `$nav`. Круг 48px, `--inverse`/`--on-inverse`, тень как у плашки сохранения, `touch-action: none`, `aria-label="Сменить раздел: сейчас {админка|кабинет}"`, `aria-expanded`, `aria-controls`. Углы через `data-corner`: бок 16px, верх `calc(var(--top-bar) + 16px)`, низ `calc(var(--bottom-nav) + var(--save-bar) + 16px)`; переход `bottom` 0.2s, чтобы подниматься над плашкой плавно.
- [ ] Меню: панель рядом с кнопкой, раскрывается к центру экрана (снизу — вверх, справа — влево выровнено). Две ссылки: «Админка» (`AdminIcon`, `/admin`) и «Мой кабинет» (`ProfileIcon`, `/account`), текущая — `CheckIcon` и `aria-current="page"`. Закрывается выбором, тапом вне, Esc (фокус на кнопку).
- [ ] Перетаскивание: `pointerdown` + `setPointerCapture`; сдвиг > 6px — режим перетаскивания, кнопка едет за указателем через `translate`; `pointerup` в этом режиме — `cornerAt` по центру кнопки, сохранить в `localStorage["mc-switcher-corner"]` (try/catch), прилипание FLIP-ом (из точки броска в угол, 0.3s `cubic-bezier(0.2, 0, 0, 1)`; при reduced motion — сразу), меню не открывать. Иначе — обычный клик, открывает/закрывает меню.
- [ ] `PortalAccount`: у админа рендерить `<AreaSwitcher area={area} />` рядом с `AreaToast`.
- [ ] `AreaToast.module.scss`: ниже `$nav` `.region` `bottom: calc(var(--bottom-nav) + var(--save-bar) + 12px)`.
- [ ] Проверка: tsc, eslint; Chrome 390: тап открывает меню, переход в кабинет и обратно, перетаскивание в каждый угол, перезагрузка сохраняет угол, на 768 кнопки нет, у не-админа нет (проверить по коду — роль приходит с сервера).
- [ ] Commit: `feat(portal): let the admin switch areas from a floating button`

### Task 5: Настройки

**Files:**
- Modify: `src/components/Settings.tsx`, `src/ui/AccentPicker.tsx`, `AccentPicker.module.scss`, `app/(account)/account/settings/page.tsx`, `app/(admin)/admin/settings/page.tsx`, `src/components/portal/PortalAccount.tsx`, `PortalShell.module.scss`
- Create: `src/components/Settings.module.scss`

**Interfaces:**
- Consumes: `ThemeSwitcher wide` (задача 3), `LogoutButton` (задача 2).

- [ ] Описание страницы в обоих `page.tsx`: «Как портал выглядит у вас. Видно только вам и только в этом браузере.»
- [ ] `Settings`: сетка `repeat(auto-fit, minmax(min(100%, 360px), 1fr))`, gap как между карточками; `Section title="Тема"` с `<ThemeSwitcher wide />`; `Section title="Цвет портала" description="Кнопки, ссылки, отметки и счётчики."` с `AccentPicker`; ниже на всю строку `<LogoutButton />`. Без `SettingRow` и без вложенных «колодцев». Удалить `PhoneThemeRow` и `.phoneRows`.
- [ ] `AccentPicker`: сетка с контейнер-запросом — 8 колонок, если в контейнере ≥ 8 × 44px + промежутки, иначе 4 (ровно 4×2). Подписи цветов — только для скринридера и `title`; ячейка ≥ 44×44, кружок 28px, выбранный — с `CheckIcon` как сейчас.
- [ ] Проверка: tsc, eslint; Chrome 360 (тема во всю ширину с подписями, цвета 4×2, «Выйти» внизу) и 1440 (два блока рядом, цвета в ряд); `/admin/settings` так же.
- [ ] Commit: `feat(settings): split theme and colour into their own cards`

### Task 6: Рамка наведения и пилюли

**Files:**
- Modify: `app/globals.scss`, `src/components/portal/Kit.module.scss`, `src/components/portal/Toolbar.tsx`; по итогам аудита — файлы найденных пилюль

- [ ] `globals.scss`: `--hover-ring: inset 0 0 0 2px var(--text)`. Найти `grep -rn ":hover" src app` правила, где рамка/кольцо при наведении берёт `--accent*`, и перевести на `--hover-ring`/`--text`. Кольцо фокуса не трогать.
- [ ] Аудит пилюль: `.pill` и `.selectPill` (Kit), `ThemeSwitcher .option`, `AccentPicker`, метки задач (`Tasks.module.scss .label*`), фильтры уведомлений. У каждой выбранное состояние меняет только цвета/фон: одинаковые `min-height`, `padding`, `font-weight`, `border`. Расхождения исправить; записать в коммит, что нашлось.
- [ ] `.pills` ниже `$nav`: одна строка — `flex-wrap: nowrap; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none` (+ `::-webkit-scrollbar { display: none }`), выход до краёв экрана `margin-inline: -16px; padding-inline: 16px; scroll-padding-inline: 16px`, `padding-block: 4px; margin-block: -4px` (кольца не обрезаются), пилюли `flex: none`.
- [ ] `FilterPills`: `ref` на группу и `useEffect` по `value`: если выбранная пилюля за пределами видимой части группы — выставить `scrollLeft` группы так, чтобы она была видна (только горизонталь, без `scrollIntoView`).
- [ ] Проверка: tsc, eslint; Chrome 360: `/account/tasks`, `/account/notifications`, `/admin/users` — строка листается, выбранная не больше остальных, наведение (на 1440) — чёрная/белая рамка.
- [ ] Commit: `feat(portal): neutral hover ring and one-line filter pills on phones`

### Task 7: Единый вид модалок

**Files:**
- Modify: `src/ui/Dialog.module.scss`, `src/ui/form/FormActions.tsx`; по итогам аудита — модалки из списка ниже

- [ ] `FormActions`: корню добавить `data-actions`. Блоки действий в модалках, сделанные не через `FormActions` (подтверждения из задачи 2, `MemberPicker`, `AvatarDialog` и т. п.), тоже помечаются `data-actions`.
- [ ] `Dialog.module.scss` на ≤`$phone`: `[data-actions]` внутри `.inner` — `position: sticky; bottom: 0` с фоном карточки и отступом сверху 12px (кнопки всегда видны у низа шторки), кнопки `flex: 1 1 0` на всю ширину, основное действие последним (справа).
- [ ] Пройти все модалки: `ProjectView` (2), `MemberRoster` (2), `ProjectAdminView` (2), `TeamView`, `TaskView`, `TaskBoard`, `TaskAttachments`, `ResumeSection`, `ResumeFile`, `Notifications`, `UserView`, `UserCreate`, `TeamCreate`, `ProjectCreate`, `ProfileLinks`, `PasswordForm`, `AvatarDialog`. Проверить: заголовок только через `title` у `Dialog`, крестик есть, отступы не переопределены, действия последним блоком. Отклонения исправить.
- [ ] Проверка: tsc, eslint; Chrome 360 и 1440 — открыть 5–6 разных модалок (смена пароля, ссылки профиля, создание пользователя, состав команды, задача), ничего не сохранять.
- [ ] Commit: `feat(ui): give every dialog the same layout and pinned actions on phones`

### Task 8: Плашка сохранения на телефоне

**Files:**
- Modify: `src/components/account-sections/ProfileForm.tsx`, `ProfileForm.module.scss`

**Interfaces:**
- Produces: `:root:has(.saveBarActive) { --save-bar: 72px }` ниже `$nav` (переключатель и тост поднимаются).

- [ ] Ниже `$nav` плашка остаётся пилюлей в одну строку: `bottom: calc(var(--bottom-nav) + 12px)`, `width: fit-content; max-width: 100%`. Текст на телефоне — «Не сохранено» вместо «Есть несохранённые изменения» (две версии в разметке, одна скрыта `display: none` по ширине — в `role="status"` читается видимая). «Отменить» на телефоне — круглая кнопка 44px с `UndoIcon` и `aria-label="Отменить изменения"`. Убрать прежнее правило «карточка во всю ширину» для ≤`$phone`. `scroll-padding-bottom` учитывает `--bottom-nav`.
- [ ] Проверка: tsc, eslint; Chrome 360 и 390: изменить поле (не сохранять), плашка над нижним меню в одну строку, переключатель админа поднялся над ней, «Отменить» сбрасывает; 1440 — как было.
- [ ] Commit: `feat(profile): float the save bar above the phone navigation`

---

## Этап 2 (отдельный план после проверки каркаса)

Пункты документа, которые не входят в этот план:

- **п. 3 Главная (кабинет):** заголовок «Панель»; в розовой карточке только заголовок (+ десктоп); календарь у заголовка — сегодня в свёрнутом виде, по нажатию месяц с днями недели и дедлайнами (+ десктоп); ровная сетка легенды «Мои задачи»; «Мои проекты» без фона и описания, горизонтальный скролл с точками; без блока «Уведомления» на телефоне.
- **п. 4 Мои задачи:** чище дизайн; фильтр по проектам — скролл пилюль (сделано в задаче 6); статус — select вместо пилюль.
- **п. 5 Команда:** убрать текст про права; «Изменить» только тимлиду или админу; модалка состава удобная на телефоне; проекты команды каруселью с точками. Назначение ролей тимлидом — ждёт API.
- **п. 6 Уведомления:** пилюли скроллом (задача 6); пустое состояние на высоту экрана.
- **п. 7 Резюме:** «Добавить сертификат» — компактно на всю ширину, как «Добавить образование»; сертификаты сеткой в 2 колонки с превью.
- **п. 8 Профиль:** аватар крупнее слева, имя и направление справа; «Навыки» — 10–12 популярных и «Показать все (N)», фильтр подсказок по вводу. (Плашка сохранения — задача 8.)
- **п. 11 Админка, главная:** календарь как в кабинете, без отметок сроков (ждёт API); убрать «Последние заявки».
- **п. 12 Админка, участники:** компактная статистика; пилюли скроллом (задача 6); на странице участника убрать «Изменить» в «Аккаунте», «Удалить» рядом с «Заблокировать», «Сменить пароль» остаётся.
- **п. 13 Админка, команды:** в карточке логотип, название, число участников со стопкой аватарок; без «Тимлид» и «Проекты»; компактнее.
- **п. 14, права админа:** админ не редактирует данные участников (вместе с п. 12).
