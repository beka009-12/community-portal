# Motion Community — Service

Закрытая часть Motion Community для участников и администраторов: личный кабинет и админ-панель. Публичный сайт — отдельное приложение `community-client`.

## Стек

| Назначение | Библиотека |
| --- | --- |
| Фреймворк | [Next.js 16](https://nextjs.org) (App Router), [React 19](https://react.dev) |
| Язык | TypeScript 5 (strict) |
| Данные | [TanStack Query 5](https://tanstack.com/query), [axios](https://axios-http.com) |
| API-клиент | [orval](https://orval.dev) — хуки React Query и типы из OpenAPI-схемы бэкенда |
| Валидация форм | [zod 4](https://zod.dev) |
| Стили | SCSS-модули ([sass](https://sass-lang.com)) |
| Анимации | [motion](https://motion.dev) |
| Перетаскивание | [dnd-kit](https://dndkit.com) — карточки на доске задач |
| Линтер | ESLint 9 + `eslint-config-next` |
| Пакетный менеджер | [Bun](https://bun.sh) 1.3 |

## Разделы

- `/login` — вход
- `/account` — профиль, резюме, уведомления, мои задачи, команды и проекты
- `/account/projects/[id]/tasks` — доска задач проекта, `/account/projects/[id]/tasks/[taskId]` — задача: комментарии, вложения, история
- `/admin` — обзор, пользователи, команды, проекты, заявки клиентов

Доступ разделён по ролям `Member` и `Admin`.

## Запуск

```bash
bun install
cp .env.example .env   # заполнить переменные, см. ниже
bun dev
```

Приложение откроется на [http://localhost:3000](http://localhost:3000). Нужен запущенный бэкенд.

### Переменные окружения

| Переменная | Описание |
| --- | --- |
| `API_URL` | Адрес бэкенда без пути, например `http://localhost:8000` |
| `CLIENT_SITE_URL` | Адрес публичного сайта (`community-client`) |
| `AUTH_SECRET` | Ключ подписи сессии, любая длинная случайная строка: `openssl rand -base64 32` |

Все переменные серверные: в браузер не попадают.

## Скрипты

| Команда | Действие |
| --- | --- |
| `bun dev` | Dev-сервер |
| `bun run build` | Продакшн-сборка |
| `bun start` | Запуск сборки |
| `bun run lint` | ESLint |
| `bun run api:generate` | Перегенерировать API-клиент в `src/api/generated` из схемы бэкенда |

`src/api/generated` создаётся автоматически — руками не редактировать.

## Структура

```
app/            маршруты: (auth), (account), (admin), bff/
proxy.ts        обновление токена и редиректы по ролям
src/
  actions/      Server Actions (вход, выход)
  api/          axios-инстанс, обёртки над сгенерированным клиентом
  components/   экраны и их секции
  layout/       шапка, подвал
  lib/          утилиты, zod-схемы форм
  server/       серверный код: авторизация, запросы к API
  ui/           общие компоненты (формы, диалоги)
```

## Авторизация и запросы

- Токены хранятся только в `httpOnly`-cookie, JavaScript страницы их не видит.
- Браузер ходит не в API напрямую, а в BFF-маршрут `/bff/...`, который добавляет токен и проксирует запрос на `API_URL`.
- Вход, выход и обновление токена — через Server Actions и `proxy.ts`.
- Проверка ролей — в layout'ах разделов; бэкенд дополнительно проверяет каждый запрос.

## Безопасность

- `.env` не коммитится. Секреты — только через переменные окружения.
- `AUTH_SECRET` для каждого окружения свой.
