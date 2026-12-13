# ARCHITECTURE: Книга рецептов

## 1. Обзор

Одностраничное React-приложение для управления личной коллекцией рецептов. Данные хранятся в Supabase (таблица `public.recipes`), сервера приложений нет.

**Стек:** React 19, Vite 8, JavaScript (без TypeScript), shadcn/ui, Tailwind CSS v4, кастомные CSS-переменные.

---

## 2. Структура проекта

```
Recipe book vibecoding/
├── src/
│   ├── main.jsx              # Точка входа, рендер App
│   ├── App.jsx               # Главный компонент: список + модалки
│   ├── auth.js               # Авторизация: getSession, signInWithPassword, signOut, onAuthStateChange
│   ├── supabase.js           # Клиент Supabase (URL и publishable key из .env.local, таймаут запросов)
│   ├── storage.js            # Работа с таблицей recipes: загрузка, добавление, правка, комментарии, архив
│   ├── helpers.js            # Утилиты: makeId, nowIso, normalizeUrl, getDomain, splitLines, форматтеры
│   ├── globals.css           # Tailwind + CSS-переменные shadcn
│   ├── styles.css            # Кастомные стили (~1177 строк)
│   ├── components/
│   │   ├── AddRecipeDialog.jsx   # Форма добавления/редактирования рецепта
│   │   ├── RecipeCard.jsx        # Карточка рецепта (поверх списка на узких экранах, справа на десктопе)
│   │   ├── RecipeRow.jsx         # Строка в списке рецептов
│   │   ├── AccountMenu.jsx       # Меню аккаунта (аватар + dropdown)
│   │   ├── LoginScreen.jsx       # Экран входа: email + пароль (отдельный файл)
│   │   ├── ui.jsx                # Кастомные SVG-иконки, Thumbnail, EmptyState
│   │   └── ui/                   # shadcn/ui компоненты
│   │       ├── button.jsx
│   │       ├── input.jsx
│   │       ├── textarea.jsx
│   │       ├── tabs.jsx
│   │       └── dialog.jsx
│   └── lib/
│       └── utils.js              # cn() утилита для shadcn
├── supabase/
│   └── schema.sql                # Единый источник SQL: таблица, RLS, права, триггер
├── .env.example                  # Имена переменных окружения без значений
├── README.md                     # Как запустить, проверить и опубликовать
├── PRD.md                        # Продуктовые требования
├── ARCHITECTURE.md               # Архитектура проекта
├── AGENTS.md                     # Правила работы с проектом
├── DESIGN.md                     # Визуальный стиль и дизайн-система
├── PLAN-shadcn.md              # План перехода на shadcn/ui
├── package.json
├── vite.config.js
└── index.html
```

---

## 3. Сущности

### Recipe

| Поле | Тип | Описание | Обязательное |
|------|-----|----------|-------------|
| `id` | string (uuid) | Уникальный идентификатор | да |
| `title` | string | Название | да |
| `sourceUrl` | string \| null | Ссылка на оригинал | нет |
| `imageUrl` | string \| null | URL фотографии | нет |
| `ingredients` | string[] | Список ингредиентов (каждый с новой строки) | нет |
| `preparation` | string | Текст рецепта с переносами строк | нет |
| `isFavorite` | boolean | В избранном | нет |
| `archived` | boolean | В архиве | нет |
| `archiveReason` | string \| null | Причина архивации | нет |
| `createdAt` | string (ISO) | Дата создания | нет |
| `updatedAt` | string (ISO) | Дата последнего обновления | нет |
| `comments` | Comment[] | Комментарии к рецепту | нет |

### Comment

| Поле | Тип | Описание |
|------|-----|----------|
| `id` | string (uuid) | Уникальный идентификатор |
| `text` | string | Текст комментария |
| `createdAt` | string (ISO) | Дата создания |

### User (Supabase)

| Поле | Тип | Описание |
|------|-----|----------|
| `id` | string (uuid) | Уникальный идентификатор пользователя (Supabase auth.users) |
| `email` | string | Email пользователя |

Пользователь создаётся в Supabase Dashboard → Authentication → Users. Данные аутентификации хранятся в Supabase, сессия — в localStorage браузера через Supabase Client.

---

## 4. Хранение данных

### Supabase (таблица `public.recipes`)

| Поле | Тип | Описание |
|------|-----|----------|
| `id` | uuid | Уникальный идентификатор (Supabase) |
| `user_id` | uuid | Ссылка на `auth.users.id` |
| `title` | text | Название рецепта |
| `source_url` | text \| null | Ссылка на оригинал |
| `image_url` | text \| null | URL фотографии |
| `ingredients` | text[] | Массив ингредиентов |
| `preparation` | text | Текст рецепта |
| `is_favorite` | boolean | В избранном |
| `archived` | boolean | В архиве |
| `archive_reason` | text \| null | Причина архивации |
| `comments` | jsonb | Массив комментариев (JSON) |
| `created_at` | timestamptz | Дата создания |
| `updated_at` | timestamptz | Дата последнего обновления (авто-триггер) |

- RLS: `authenticated` видит и меняет только строки со своим `user_id`.
- Индекс по `(user_id, created_at desc)`.
- Триггер `set_updated_at` автообновляет `updated_at` при каждом UPDATE.
- Права: `anon` (гость без входа) не имеет доступа к таблице. `authenticated` может только читать (`select`), добавлять (`insert`) и менять (`update`) строки. Права на `delete` нет, потому что в приложении рецепты только архивируются.
- Политики RLS: `select`, `insert` и `update` проверяют, что `user_id` равен `auth.uid()`. В `insert` и `update` проверка есть и для новых значений, поэтому пользователь не может записать рецепт на чужой `user_id`.
- Приложение отправляет `user_id` в запросах, но безопасность от этого не зависит: решение принимает база по токену входа.

### Комментарии (jsonb)

Комментарии хранятся вложенными в колонку `comments` таблицы `recipes`:

```json
[
  { "id": "uuid", "text": "приготовила, соли меньше", "createdAt": "2026-11-16T18:30:00.000Z" }
]
```

Отдельной таблицы для комментариев нет.

### localStorage (Supabase Client)

| Ключ | Формат | Описание |
|------|--------|----------|
| `sb-{project-ref}-auth-token` | JSON | Токен сессии Supabase |

- Сессия хранится в localStorage через Supabase Client.
- При повторном открытии — если сессия есть, сразу показывается список.

### Старые данные в localStorage браузера

Старые записи в ключах `recipebook.data.v1:{email}` остаются в браузере как есть — не переносим, не конвертируем.

---

## 5. Поток данных

```
┌─────────────────────────────────────────────────────────┐
│                        Пользователь                      │
└──────────────┬──────────────────────────────┬───────────┘
               │                              │
               ▼                              ▼
┌──────────────────────┐          ┌────────────────────────┐
│   Экран входа         │          │   Основное приложение   │
│   (LoginScreen)       │          │   (App)                │
│                       │          │                        │
│  1. Ввод email        │          │  - Список рецептов      │
│  2. Ввод пароля       │          │  - Вкладки              │
│  3. signInWithPassword│          │  - Поиск               │
│     → Supabase        │          │  - Карточка рецепта    │
│                       │          │  - Форма добавления    │
└──────────────────────┘          │                        │
                                  │                        │
                                  ▼                        ▼
                         ┌────────────────────────────────┐
                         │   storage.js                   │
                         │                                │
                         │  loadData(userId)              │
                         │    → supabase.from('recipes')  │
                         │      .select().eq('user_id')   │
                         │  addRecipe(recipe, userId)     │
                         │    → supabase.from('recipes')  │
                         │      .insert()                 │
                         │  updateRecipe(id, recipe)      │
                         │    → supabase.from('recipes')  │
                         │      .update()                 │
                         │  addComment(id, comment)       │
                         │    → supabase.from('recipes')  │
                         │      .update({ comments })     │
                         │  toggleFavorite(id, flag)      │
                         │    → supabase.from('recipes')  │
                         │      .update()                 │
                         │  archiveRecipe(id, reason)     │
                         │  restoreRecipe(id)             │
                         └────────────────────────────────┘
```

### Состояния приложения (App.jsx)

| Состояние | Что показывает |
|-----------|---------------|
| `checkingAuth === true` | «Проверяем вход…» |
| `checkingAuth === false && authUser === null` | LoginScreen — экран входа |
| `checkingAuth === false && authUser !== null` | Список рецептов + аватар + модалки |

Пользователь для `authUser` всегда берётся из сессии Supabase (`getSession()` и `onAuthStateChange`), поэтому в нём есть и `email`, и `id`.

### Состояния входа (LoginScreen)

| Состояние | Что показывает |
|-----------|---------------|
| Пустая форма | Поля email, пароль + кнопка «Войти» |
| `error` | Сообщение об ошибке под полями |
| `loading` | Кнопка «Входим…» |

### Состояния модалок (view state)

| `view.type` | Что показывает |
|-------------|---------------|
| `null` | Ничего, только список |
| `'add'` | Форма добавления нового рецепта |
| `'edit'` | Форма редактирования (с заполненными данными) |
| `'card'` | Карточка рецепта |

### Адаптивный layout (useMediaQuery)

В `App.jsx` используется хук `useMediaQuery('(min-width: 1024px)')` для переключения между режимами:

- `isDesktop === true` (≥ 1024 px): двухколоночный grid `.app-layout` (40% / 1fr). Слева `.recipe-list-pane` — список, справа `.card-pane` — карточка или заглушка.
- `isDesktop === false` (< 1024 px): одноколоночный список, карточка и форма добавления открываются поверх списка как Dialog (`modal--card` / `modal--sheet`).

### Карточка в `.card-pane`

- При `view.type === 'card'` и найденном рецепте: `.card-pane-content` с кнопкой закрытия (крестик) и `<RecipeCard>`.
- При отсутствии выбранного рецепта: заглушка `.card-pane-empty` с иконкой `BowlIcon` и текстом «Выберите рецепт, чтобы увидеть детали».
- Кнопка закрытия (`card-close-btn`) вызывает `setView(null)` — возвращает к списку.

### Подсветка строки (RecipeRow)

Компонент `RecipeRow` принимает проп `isActive` (булево). При `true` добавляется CSS-класс `is-active` к `<li>`, что визуально выделяет строку рецепта, соответствующего открытой карточке в `.card-pane`.

---

## 6. Компоненты

### App.jsx

Главный компонент. Управляет:
- Состоянием авторизации (`authUser`)
- Списком рецептов (`recipes`) и сообщением об ошибке загрузки (`warning`, кнопка «Повторить»)
- Защитой от двойного сохранения (`saving` для интерфейса и `savingRef` для мгновенной проверки)
- Текущей вкладкой (`tab`) и поиском (`query`)
- Открытыми модалками (`view`)
- Всплывающими уведомлениями (`toast`)

Дочерние компоненты:
- `LoginScreen` — экран входа (отдельный файл `LoginScreen.jsx`)
- `AccountMenu` — меню аккаунта
- `AddRecipeDialog` — форма добавления/редактирования
- `RecipeCard` — карточка рецепта
- `RecipeRow` — строка списка
- `EmptyState` — пустые состояния

### LoginScreen.jsx

Экран входа с двумя полями: email и пароль.

**Состояния:** `email`, `password`, `error`, `loading`.

**Логика:**
- Валидация email (содержит `@`) и пароля (не пустой).
- `signInWithPassword(email, password)` → Supabase.
- Ошибка → сообщение «Неверный email или пароль».
- Успех → `onLogin()` → `App.jsx` сам читает пользователя из сессии Supabase и показывает приложение.

**Стили:** `.login`, `.login-inner`, `.login-form`, `.field-error`, `.login-btn`.

### AddRecipeDialog.jsx

Форма добавления и редактирования рецепта.

**Поля:**
- Название (обязательное, Input)
- Ссылка на оригинал (Input, URL)
- Фото по ссылке (Input, URL)
- Ингредиенты (Textarea, каждый с новой строки)
- Рецепт (Textarea, plain string)

**Состояния:** `title`, `sourceUrl`, `imageUrl`, `ingredients`, `preparation`, `titleError`

**Логика:**
- Валидация: пустое название → подсказка «Введите название»
- Сохранение: `onSave({ title, sourceUrl, imageUrl, ingredients, preparation })`
- При редактировании: `initialData` заполняет все поля

### RecipeCard.jsx

Отображение рецепта и действия с ним.

**Блоки (сверху вниз):**
1. Фото (Thumbnail)
2. Название (h2)
3. Баннер архива (если архивный)
4. Ссылка на оригинал (с доменом)
5. Кнопки действий (Избранное, Редактировать, В архив / Вернуть)
6. Ингредиенты (ul)
7. Приготовление (p с white-space: pre-wrap)
8. Комментарии (форма + список)

### RecipeRow.jsx

Компактная строка в списке рецептов.

**Содержимое:**
- Thumbnail (фото или заглушка)
- Название (span)
- Сердечко (только для неархивных)

### AccountMenu.jsx

Меню аккаунта, открывается по клику на аватар.

**Содержимое:**
- Аватар (круг с первой буквой email)
- Email пользователя
- Кнопка «Закрыть»
- Кнопка «Выйти» (`signOut()` → возврат на экран входа)

### auth.js

Модуль авторизации через Supabase.

| Функция | Описание |
|---------|----------|
| `getSession()` | `supabase.auth.getSession()` — проверка текущей сессии |
| `signInWithPassword(email, password)` | `supabase.auth.signInWithPassword({ email, password })` |
| `signOut()` | `supabase.auth.signOut()` |
| `onAuthStateChange(callback)` | `supabase.auth.onAuthStateChange(callback)` — подписка на изменения сессии |

Сессия хранится в localStorage через Supabase Client. При успешной авторизации Supabase создаёт сессию и сохраняет токен.

### supabase.js

Модуль инициализации клиента Supabase.

| Экспорт | Описание |
|---------|----------|
| `supabase` | Клиент, созданный `createClient(url, key, { global: { fetch } })` |

Инициализируется из переменных окружения `VITE_SUPABASE_URL` и `VITE_SUPABASE_PUBLISHABLE_KEY`. Все запросы идут через обёртку `fetchWithTimeout`: без сети запрос завершается ошибкой сразу, при зависании сервера через 10 секунд. Иначе браузер ждёт ответ около минуты.

### storage.js

Модуль работы с таблицей `recipes` через `supabase-js`. camelCase ↔ snake_case маппинг в одном месте. При ошибке функции выбрасывают исключение, а `App.jsx` показывает сообщение пользователю.

| Функция | Описание |
|---------|----------|
| `loadData(userId)` | `SELECT * FROM recipes WHERE user_id = ? ORDER BY created_at DESC` |
| `addRecipe(recipe, userId)` | `INSERT INTO recipes (...) RETURNING *` |
| `updateRecipe(id, recipe, userId)` | `UPDATE recipes SET ... WHERE id = ? AND user_id = ?` |
| `addComment(recipeId, comment, userId)` | `UPDATE recipes SET comments = ? WHERE id = ? AND user_id = ?` (jsonb) |
| `toggleFavorite(id, isFavorite, userId)` | `UPDATE recipes SET is_favorite = ? WHERE id = ? AND user_id = ?` |
| `archiveRecipe(id, archiveReason, userId)` | `UPDATE recipes SET archived = true, archive_reason = ? WHERE id = ? AND user_id = ?` |
| `restoreRecipe(id, userId)` | `UPDATE recipes SET archived = false WHERE id = ? AND user_id = ?` |

### helpers.js

Утилиты:

| Функция | Описание |
|---------|----------|
| `makeId()` | UUID или fallback |
| `nowIso()` | ISO timestamp |
| `normalizeUrl(value)` | Добавляет https://, валидирует |
| `getDomain(url)` | Извлекает домен из URL |
| `splitLines(value)` | Разбивает на строки, убирает нумерацию |
| `formatDate(iso)` | Форматирует дату для показа |
| `formatDateTime(iso)` | Форматирует дату+время |
| `plural(count, forms)` | Склонение существительных |

---

## 7. CSS-архитектура

### globals.css

- Tailwind CSS v4 через `@import "tailwindcss"`
- Блок `@theme inline` сопоставляет CSS-переменные shadcn (`--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--accent`, `--destructive`, `--muted-foreground`, `--border` и др.) с кастомными переменными из `:root`
- `:root` содержит палитру (`--background: #F8D6EA`, `--foreground: #313131`, `--card: #F6FBDE`, `--accent: #D4E95A`, `--destructive: #D91F1F`, `--muted-foreground: #5C5C5C`, `--border: #313131`, `--radius: 20px`)
- Также определены старые имена (`--pink`, `--cream`, `--ink` и т.д.) через `var()`, на которые опираются правила в `styles.css`

### styles.css

Кастомные стили (~1177 строк), разделённые на логические блоки:

1. **CSS-переменные** (`:root`) — палитра из DESIGN.md (через `--pink`, `--cream`, `--ink` и т.д.)
2. **Базовые стили** — сброс, body, focus
3. **Приложение** — `.app`, `.app-header`, `.header-top`
4. **Компоненты UI** — кнопки, вкладки, поиск, поля ввода
5. **Список рецептов** — `.recipe-list`, `.recipe-row`, `.thumbnail`
6. **Пустые состояния** — `.empty`
7. **Модалки** — `.modal-backdrop`, `.modal--sheet`, `.modal--card`
8. **Форма** — `.sheet`, `.field`, `.segmented` (убран)
9. **Карточка рецепта** — `.card-body`, `.card-title`, `.card-section`
10. **Комментарии** — `.comment-form`, `.comments`, `.comment`
11. **Тосты** — `.toast`
12. **Аватар и аккаунт** — `.avatar`, `.avatar-btn`, `.account-menu`
13. **Экран входа** — `.login`, `.login-inner`, `.login-form`
14. **Адаптивность** — `@media (min-width: 720px)` и `@media (min-width: 1024px)` (двухколоночный grid `.app-layout`)

---

## 8. Авторизация

### Жизненный цикл

1. **Открытие приложения** → `getSession()` проверяет сессию Supabase, пока идёт проверка показывается «Проверяем вход…».
2. **Нет сессии** → показывается `LoginScreen` (email + пароль).
3. **Ввод email и пароля** → `signInWithPassword()` → Supabase создаёт сессию.
4. **Приложение читает пользователя из сессии** (`email` и `id`) и загружает рецепты: `loadData(authUser.id)`.
5. **Выход** → `signOut()` → `authUser = null`, список очищается, возврат на `LoginScreen`.
6. **Повторное открытие** → сессия сохранена в localStorage браузера → сразу виден список.

### Состояния приложения

- `checkingAuth === true` → «Проверяем вход…»
- `checkingAuth === false && authUser === null` → LoginScreen
- `checkingAuth === false && authUser !== null` → основное приложение

### Подписка на изменения сессии

`onAuthStateChange` слушает события входа и выхода, в том числе из другой вкладки. При выходе `authUser` сбрасывается в `null`, и приложение возвращается на экран входа. Список рецептов перезагружается только при смене пользователя (`authUser.id`), а не при каждом обновлении токена.

### Схема состояний

```
                 ┌──────── ошибка (неверный email или пароль) ────────┐
                 │                                                    │
                 ▼                                                    │
   Гость ──(«Войти»)──► Проверка в Supabase ──────────────────────────┘
     ▲                         │
     │                         │ успех
     │                         ▼
     └────────(«Выйти»)──── Вошёл
```

Состояния:
- **Гость**: экран входа, поля email и пароль.
- **Проверка в Supabase**: нажата «Войти», кнопка показывает «Входим…». Успех ведёт во «Вошёл», ошибка возвращает в «Гость» с сообщением «Неверный email или пароль».
- **Вошёл**: основное приложение. Кнопка «Выйти» возвращает в «Гость».

## 9. Старые данные в localStorage

Раньше (ИДЗ1) рецепты хранились в localStorage по ключам `recipebook.data.v1:{email}`. После подключения Supabase приложение их не читает, не переносит и не удаляет: они остаются в браузере как есть. Все рецепты теперь живут в таблице `public.recipes`.

## 10. Ограничения текущей реализации

- Старые данные из localStorage не переносятся.
- Вход только по email и паролю. Тестовые аккаунты создаются вручную в Supabase Dashboard. Формы регистрации и восстановления пароля нет. Открытую регистрацию в настройках проекта Supabase нужно отключить (см. аудит безопасности).
- Приложение работает только с сетью: без неё список не загружается, а сохранение завершается ошибкой, введённые данные остаются в форме.
- Избранное и комментарии показываются сразу и откатываются, если сервер вернул ошибку. Сохранение, правка и архив меняют список только после успешного ответа.
- Комментарии добавляются по схеме «прочитать массив, дописать, записать». Если один и тот же рецепт одновременно комментируют с двух устройств, один из комментариев может затереться.
- Бесплатный проект Supabase засыпает после недели без активности. Первый запрос после паузы может быть медленным или завершиться ошибкой, пока проект не включат в Dashboard.
- Сессия хранится в localStorage браузера. При очистке данных сайта нужно войти заново, рецепты при этом остаются в Supabase.
- `localhost` и `127.0.0.1` для браузера разные адреса с отдельным localStorage, поэтому сессия на одном из них не видна на другом.

## 11. Переменные окружения и безопасность

| Что | Где | Попадает в Git |
|-----|-----|----------------|
| `VITE_SUPABASE_URL` | `.env.local` (локально), секреты и переменные GitHub Actions (сборка) | нет, в репозитории только имена в `.env.example` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | то же | нет |

- Publishable key и URL проекта попадают в браузерную сборку. Это нормально: ключ рассчитан на публичное использование, а доступ к данным ограничивают политики RLS.
- Ключи `secret` и `service_role`, пароль от базы данных и пароли тестовых аккаунтов не хранятся в коде, документах и истории Git.
- Защита чужих записей обеспечивается политиками RLS в базе, а не фильтрами в интерфейсе.

## 12. Что менять при смене бэкенда

`storage.js` и `auth.js` отделяют интерфейс от хранилища. Если Supabase понадобится заменить, переписывать нужно только их, а `App.jsx` и компоненты останутся прежними.

| Сейчас | Для своего API |
|--------|----------------|
| `loadData(userId)` | `GET /api/recipes` |
| `addRecipe(recipe, userId)` | `POST /api/recipes` |
| `updateRecipe(id, recipe, userId)` | `PATCH /api/recipes/:id` |
| `addComment(...)`, `toggleFavorite(...)` | `PATCH /api/recipes/:id` |
| `archiveRecipe(...)`, `restoreRecipe(...)` | `PATCH /api/recipes/:id/archive` и `/restore` |
| `signInWithPassword`, `signOut`, `getSession` | любая другая авторизация (сессия, JWT) |

## 13. Зависимости

### Runtime

| Пакет | Версия | Назначение |
|-------|--------|------------|
| react | ^19.3.1 | UI-фреймворк |
| react-dom | ^19.3.1 | Рендер в DOM |
| @supabase/supabase-js | 2.75.0 | Клиент Supabase |
| radix-ui | ^1.4.2 | Базовые компоненты (Dialog, Tabs) |
| class-variance-authority | latest | Variants для кнопок |
| clsx | latest | Условные className |
| tailwind-merge | latest | Слияние Tailwind-классов |
| lucide-react | latest | Иконки (X в Dialog, остальные — кастомные SVG) |

### Dev

| Пакет | Версия | Назначение |
|-------|--------|------------|
| vite | ^8.3.8 | Сборщик |
| @vitejs/plugin-react | ^6.3.0 | React-плагин Vite |
| tailwindcss | ^4.0.0 | CSS-фреймворк |
| @tailwindcss/vite | ^4.0.0 | Vite-плагин Tailwind |
| postcss | ^8.5.33 | CSS-постпроцессор |
| autoprefixer | ^10.4.21 | Автопрефиксы |
| shadcn | ^3.4.0 | shadcn/ui CLI |

## Связи между сущностями

- Пользователь (User, Supabase auth.users) имеет много рецептов (Recipe): связь выражена полем `user_id` в таблице `recipes`.
- Рецепт (Recipe) содержит много комментариев (Comment): комментарии вложены в jsonb-колонку `comments` внутри рецепта.
- Избранное и архив не отдельные сущности, а поля рецепта: `is_favorite`, `archived`, `archive_reason`.
- Удаления рецептов в v1 нет: рецепт можно только отправить в архив и вернуть.

## Схема 1. Какие данные хранятся и как они связаны

```
User (Supabase auth.users)
  id (uuid), email
         │
         │ 1 пользователь — много рецептов
         │ (таблица recipes, поле user_id)
         ▼
Recipe (таблица public.recipes)
  id*, user_id*, title*, source_url, image_url, ingredients[],
  preparation, is_favorite, archived, archive_reason,
  comments (jsonb), created_at, updated_at
         │
         ▼
Comment[]  (вложены в recipe.comments, jsonb)
  id, text, createdAt

* обязательные поля: id (uuid, Supabase), user_id (uuid, auth.users), title (text)
```

## Схема 2. От нажатия «Сохранить» до записи данных

```
Пользователь     Форма (AddRecipeDialog)     App.jsx              storage.js          Supabase (recipes)
     │                     │                    │                     │                     │
     │ 1. «Сохранить»      │                    │                     │                     │
     ├────────────────────►│                    │                     │                     │
     │                     │ 2. название пустое?│                     │                     │
     │                     │    да: подсказка   │                     │                     │
     │                     │    «Введите        │                     │                     │
     │                     │    название», стоп │                     │                     │
     │                     │ 3. onSave(поля)    │                     │                     │
     │                     ├───────────────────►│                     │                     │
     │                     │                    │ 4. уже сохраняем?   │                     │
     │                     │                    │    да: игнорируем   │                     │
     │                     │                    │    повторное нажатие│                     │
     │                     │                    │ 5. addRecipe(...)   │                     │
     │                     │                    ├────────────────────►│                     │
     │                     │                    │                     │ 6. INSERT ... RETURNING *
     │                     │                    │                     ├────────────────────►│
     │                     │                    │                     │ 7. строка с id      │
     │                     │                    │                     │◄────────────────────┤
     │                     │                    │ 8. рецепт           │                     │
     │                     │                    │◄────────────────────┤                     │
     │ 9. рецепт первым    │                    │                     │                     │
     │    в списке «Все»,  │                    │                     │                     │
     │    «Рецепт добавлен»│                    │                     │                     │
     │◄────────────────────┴────────────────────┤                     │                     │
     │                                          │                     │                     │
     │ Если на шагах 6–7 ошибка или нет сети:                                               │
     │ форма остаётся открытой с введёнными данными, видно «Не удалось добавить рецепт»,   │
     │ повторное нажатие доступно                                                            │
```

## Как проверить сохранённые данные

1. Открыть приложение, войти, добавить рецепт.
2. Открыть Supabase Dashboard → Table Editor → таблица `recipes`.
3. Найти запись со своим `user_id` — там все поля рецепта, включая `comments` (jsonb).
