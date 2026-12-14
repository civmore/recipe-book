# Книга рецептов

![CI](https://github.com/civmore/recipe-book/actions/workflows/deploy.yml/badge.svg)

Личная библиотека рецептов: сохраняйте ссылки на рецепты из соцсетей и сайтов, добавляйте свои заметки, отмечайте избранное и отправляйте неудачные рецепты в архив. Вход по email и паролю, данные хранятся в Supabase, и каждый пользователь видит только свои рецепты.

- **Опубликованная версия:** https://civmore.github.io/recipe-book/
- **Репозиторий:** https://github.com/civmore/recipe-book
- **Автоматические проверки (CI/CD):** https://github.com/civmore/recipe-book/actions

## Что умеет приложение

- вход по email и паролю (Supabase Auth), выход, сохранение сессии после обновления страницы;
- добавление и редактирование рецепта: название, ссылка, фото по ссылке, ингредиенты, текст рецепта;
- поиск по названию, вкладки «Все», «Избранное», «Архив»;
- комментарии к рецептам, избранное, архив с причиной и возврат из архива;
- сообщения об ошибках сети: введённые данные остаются в форме, можно повторить.

Подробнее: [PRD.md](PRD.md), устройство проекта: [ARCHITECTURE.md](ARCHITECTURE.md), дизайн: [DESIGN.md](DESIGN.md), аудит безопасности: [SECURITY-AUDIT.md](SECURITY-AUDIT.md).

## Как войти в опубликованную версию

Регистрации в приложении нет. Для проверки используются тестовые аккаунты с вымышленными данными: адреса и пароли указаны в комментарии к сдаче работы.

## Стек

React 19, Vite, JavaScript, Tailwind CSS v4, shadcn/ui-компоненты, Supabase (Postgres + Auth), pnpm, Vitest и Testing Library, Playwright, GitHub Actions и GitHub Pages.

## Запуск на своём компьютере

Нужны Node.js (LTS) и pnpm.

```bash
pnpm install
cp .env.example .env.local   # в Windows PowerShell: Copy-Item .env.example .env.local
# впишите значения в .env.local (см. ниже)
pnpm dev
```

Приложение откроется на `http://127.0.0.1:5173`.

### Переменные окружения

Файл `.env.local` лежит рядом с `package.json` и в Git не попадает. Значения берутся в Supabase Dashboard (кнопка Connect на главной странице проекта):

| Переменная | Что это |
|------------|---------|
| `VITE_SUPABASE_URL` | адрес проекта Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | публичный (publishable) ключ |

Ключи `secret` и `service_role` в приложение не нужны и в проект не добавляются.

### Подготовка Supabase

1. Создайте проект в [Supabase](https://supabase.com).
2. В SQL Editor выполните файл [`supabase/schema.sql`](supabase/schema.sql): он создаёт таблицу `recipes`, включает защиту строк (RLS), выдаёт права и добавляет триггер даты изменения.
3. В Authentication → Users создайте тестовые аккаунты (включите Auto Confirm User).
4. В Authentication → URL Configuration укажите адрес, с которого открывается приложение.

## Команды

| Команда | Что делает |
|---------|------------|
| `pnpm dev` | запуск в режиме разработки |
| `pnpm build` | сборка в папку `dist` |
| `pnpm preview` | просмотр собранной версии |
| `pnpm test` | модульные тесты и тесты компонентов (Vitest) |
| `pnpm test:e2e` | сквозной smoke-тест (Playwright) |

## Тесты

**Модульные тесты и тесты компонентов** (`pnpm test`, 20 тестов): разбор ссылок и списков, форма рецепта (сохранение, пустое название), экран входа (верный и неверный пароль), сохранение рецепта в приложении (успех, ошибка, сбой загрузки). Настоящий Supabase в них не вызывается.

**Smoke-тест Playwright** (`pnpm test:e2e`): открывает сайт, проверяет ошибку при неверном пароле, входит тестовым аккаунтом, добавляет рецепт и проверяет, что он на месте после обновления страницы. Один раз установите браузер:

```bash
pnpm exec playwright install chromium
```

Адрес сайта и данные тестового аккаунта берутся из переменных окружения (в код они не записываются):

```bash
# PowerShell
$env:SMOKE_BASE_URL = "https://civmore.github.io/recipe-book/"
$env:SMOKE_TEST_EMAIL = "..."
$env:SMOKE_TEST_PASSWORD = "..."
pnpm test:e2e
```

Без `SMOKE_TEST_EMAIL` и `SMOKE_TEST_PASSWORD` выполняется только проверка неверного пароля.

## Публикация и CI/CD

Workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) запускается при push в `main` и в pull request:

1. **Тесты и сборка:** `pnpm test`, затем `pnpm build` (адрес и публичный ключ Supabase передаются из секретов репозитория).
2. **Публикация на GitHub Pages:** только для `main`, после успешных тестов.
3. **Smoke-тест** опубликованного сайта (Playwright): входит отдельным тестовым аккаунтом. При сбое отчёт Playwright сохраняется как артефакт запуска.

Секреты репозитория: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SMOKE_TEST_EMAIL`, `SMOKE_TEST_PASSWORD`.