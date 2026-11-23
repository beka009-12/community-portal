# Страницы на телефоне (этап 2) — план

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** пп. 3–8, 11–13 и «права админа» из документа мобильных правок — страницы кабинета и админки на телефоне, календарь-месяц у заголовка «Панель».

**Architecture:** Два новых общих компонента (календарь-поповер, карусель для `CoverGrid`) и точечные правки страниц. «Телефон» — CSS `max-width: $nav - 1`; где телефону нужна другая разметка, рендерятся обе версии, лишняя скрыта CSS-ом.

**Tech Stack:** Next.js 16, React 19, TypeScript strict, SCSS-модули, React Query (orval).

**Spec:** `docs/superpowers/specs/2026-11-23-mobile-pages-design.md`

## Global Constraints

- Тестового раннера нет: задача = `npx tsc --noEmit -p .` + `npx eslint <файлы>` + Chrome (iframe 360/390 и ~1000px; обе темы на ключевых экранах).
- Живой API: ничего не сохранять/удалять; модалки — до кнопки, «Отмена».
- Токены цветов, `-webkit-` перед стандартным свойством, hover под `(hover: hover)`, движение под reduced-motion.
- Тексты — дословно из спеки. Компоненты PascalCase, хелперы `src/lib/` kebab-case.
- Коммит на задачу, английский, Conventional Commits, `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Не коммитить `bun.lock`, `src/api/index.ts`, `src/api/mock-tasks.ts`.

## Review Focus

- Календарь: месяц, где 1-е число — воскресенье (смещение 6), февраль високосного года, переход декабрь → январь (год меняется) (задача 1).
- Календарь до гидрации: сервер не знает дату — пилюля без даты, без ошибок гидрации (задача 1).
- Карусель с 1 проектом — точек нет; с 0 — пустой текст, как сейчас (задача 2).
- Навыки: при вводе текста видны все подходящие, а не первые 12; «Показать все» не теряется после добавления навыка (задача 7).
- Админ на своей странице участника — ни «Удалить», ни «Заблокировать» (как сейчас «Это вы») (задача 8).

---

### Task 1: Календарь-месяц и заголовок «Панель»

**Files:** Create `src/lib/month-grid.ts`, `src/components/portal/MonthCalendar.tsx`, `MonthCalendar.module.scss`, `src/components/home-sections/TaskCalendar.tsx`; Modify `PortalHeader.tsx`, `Kit.module.scss`, `app/(account)/account/page.tsx`, `app/(admin)/admin/page.tsx`, `AccountHome.tsx`, `AdminOverview.tsx`, `nav-sections.tsx`, `src/ui/icons.tsx` (`CalendarIcon`); Delete `WeekCalendar.tsx` и его стили, если больше не используются.

**Interfaces:**
- `monthGrid(year: number, month: number): (string | null)[]` — ISO-даты «YYYY-MM-DD» месяца с `null` до первого дня (неделя с понедельника), `isoDay(date: Date): string`.
- `MonthCalendar: FC<{ marks?: readonly string[]; marksNote?: string }>` — пилюля «Пн, 23 ноября» + поповер.
- `PortalHeader` получает `aside?: ReactNode` — рядом с заголовком в одной строке.

- [ ] `month-grid.ts` с функциями выше.
- [ ] `MonthCalendar`: пилюля (иконка календаря, «Пн, 23 ноября» после гидрации, до — «Сегодня»), `aria-expanded`/`aria-controls`. Поповер под пилюлей, справа, ширина `min(320px, calc(100vw - 32px))`: «‹ Ноябрь 2026 ›» (кнопки «Предыдущий месяц»/«Следующий месяц», заголовок `aria-live="polite"`), Пн–Вс, сетка; сегодня — инверсный круг, `aria-current="date"`; отметка — точка + «, есть срок» для скринридера; `marksNote` под сеткой, если в месяце есть отметки. Закрытие: тап мимо, Esc (фокус на пилюлю), повторное нажатие. Открывается на текущем месяце.
- [ ] `TaskCalendar` (кабинет): `useQueries` по `getMeTasksListQueryOptions({ status })` для To_do/In_progress/Review (те же ключи, что у `AccountHome`), отметки — `due_date` задач; `marksNote="Точка — срок вашей задачи."`.
- [ ] Шапки: кабинет — `title="Панель"`, `aside={<TaskCalendar />}`, кнопка «Мои задачи» скрыта на телефоне; админка — `title="Панель"`, `aside={<MonthCalendar />}`; `metadata.title` «Панель — Motion Community». В `nav-sections` админки «Обзор» → «Главная».
- [ ] Убрать недельный календарь из боковых колонок обеих главных (и из скелета).
- [ ] Проверка: 390 и 1000, обе темы, листание месяцев, Esc.
- [ ] Commit: `feat(home): show a month calendar beside the dashboard title`

### Task 2: Карусель и главная кабинета

**Files:** Modify `CoverGrid.tsx`, `Kit.module.scss`, `Section.tsx`, `Section.module.scss`, `AccountHome.tsx`, `AccountHome.module.scss`

**Interfaces:** `CoverGrid` получает `carousel?: boolean` (только телефон); `Section` получает `phoneBare?: boolean` (на телефоне без фона и отступов карточки).

- [ ] Карусель ниже `$nav`: ряд со scroll-snap, карточка 80%, выход до краёв экрана; точки-кнопки «Проект N из M» (зона 24px), активная — по прокрутке; при ≤ 1 элементе точек нет.
- [ ] Главная: у карточки задач только заголовок; «Мои проекты» без описания, `phoneBare`, `carousel`; «Уведомления» скрыты на телефоне; легенда «Мои задачи» — 2 колонки на телефоне, иначе 4 (`AccountHome.module.scss .legend` и скелет).
- [ ] Проверка: 360/390/1000.
- [ ] Commit: `feat(home): projects carousel and a quieter dashboard on phones`

### Task 3: Страница команды

**Files:** Modify `src/components/teams-sections/TeamView.tsx`

- [ ] Убрать описание у «Состав»; `onRoleChange` в `MemberRoster` только если `me.role === "Admin"` (через `useTeamsMembersPartialUpdate` + обновление), тимлид — только убирает. Проекты — `carousel`. Проверить модалку состава на 360.
- [ ] Commit: `feat(teams): carousel for team projects and roles for the admin`

### Task 4: Мои задачи на телефоне

**Files:** Modify `src/components/tasks-sections/MyTasks.tsx`, `Kit.module.scss` (или модуль задач)

- [ ] Ниже `$nav`: пилюли статуса скрыты, вместо них `SelectPill` «Все колонки»; статус, приоритет, тип — одна строка со скроллом; поиск под ней во всю ширину. Десктоп без изменений.
- [ ] Commit: `feat(tasks): status as a select and one row of filters on phones`

### Task 5: Пустые уведомления

**Files:** Modify `Notifications.tsx`, `Notifications.module.scss`

- [ ] Пустое состояние на телефоне: `min-height` на свободную высоту, по центру `BellIcon` в круге и текст.
- [ ] Commit: `feat(notifications): fill the phone screen when there are none`

### Task 6: Сертификаты

**Files:** Modify `ResumeItems.tsx`, `ResumeItems.module.scss`

- [ ] `Tiles` на телефоне: 2 колонки с превью, плитка «Добавить» скрыта, под сеткой `form.addRow` с тем же текстом.
- [ ] Commit: `feat(resume): certificates in two columns with a compact add row on phones`

### Task 7: Профиль — шапка и навыки

**Files:** Modify `ProfileHero.module.scss`, `SkillsField.tsx`, `SkillsField.module.scss`

- [ ] Шапка на телефоне: аватар 96px слева, имя/направление справа.
- [ ] Навыки: без ввода — первые 12 популярных и кнопка «Показать все (N)»/«Свернуть» (`aria-expanded`); с вводом — все подходящие.
- [ ] Commit: `feat(profile): side-by-side hero and a shorter skills list`

### Task 8: Админка — главная и участники

**Files:** Modify `AdminOverview.tsx`, `Kit.module.scss` (`.stats` на телефоне), `UserView.tsx`, `UserAccess.tsx`, `UserDelete.tsx`; Delete `UserAccountForm.tsx`, если больше не используется

- [ ] «Последние заявки» скрыты на телефоне.
- [ ] Статистика на телефоне 2×2, отступы и число меньше.
- [ ] Страница участника: без «Изменить» и модалки; `UserDelete` — красная кнопка «Удалить» с модалкой (текст из спеки) рядом с «Заблокировать» в «Доступе».
- [ ] Commit: `feat(admin): read-only member page, delete beside block, compact stats`

### Task 9: Админка — карточки команд

**Files:** Modify `TeamTable.tsx`, `TeamTable.module.scss`

- [ ] Ниже `$nav`: логотип, название, «N участников» со стопкой аватарок; «Тимлид» и «Проекты» скрыты; компактнее.
- [ ] Commit: `feat(admin): compact team cards on phones`
