# PLAN: Переход на shadcn/ui (v1)

## Статус: Завершено

## Дата начала: 2026-11-15
## Дата завершения: 2026-11-21

---

## Контекст

Проект «Книга рецептов» — React + Vite, JavaScript, без TypeScript.
Данные в localStorage, один экран, мобильный-first.
Дизайн кастомный (CSS-переменные в styles.css), DESIGN.md — отдельным шагом.

---

## Что было сделано

### shadcn/ui компоненты подключены и используются:

| Компонент | Файл | Где используется |
|-----------|------|-----------------|
| `Button` | `src/components/ui/button.jsx` | App.jsx, AddRecipeDialog, RecipeCard, RecipeRow, AccountMenu, LoginScreen |
| `Input` | `src/components/ui/input.jsx` | AddRecipeDialog, RecipeCard, LoginScreen |
| `Textarea` | `src/components/ui/textarea.jsx` | AddRecipeDialog, RecipeCard |
| `Tabs` | `src/components/ui/tabs.jsx` | App.jsx (вкладки «Все / Избранное / Архив») |
| `Dialog` | `src/components/ui/dialog.jsx` | AddRecipeDialog, RecipeCard, AccountMenu |

### CSS-переменные shadcn сопоставлены с палитрой DESIGN.md:

| Переменная shadcn | Цвет DESIGN.md | Значение |
|-------------------|---------------|----------|
| `--background` | background | `#F8D6EA` |
| `--foreground` | ink | `#313131` |
| `--card` | surface | `#F6FBDE` |
| `--primary` | ink | `#313131` |
| `--accent` | accent-lime | `#D4E95A` |
| `--destructive` | accent-red-strong | `#D91F1F` |
| `--muted-foreground` | ink-muted | `#5C5C5C` |
| `--border` | border | `#313131` |

---

## Обновления после перехода

### Убрано:
- Переключатель «Шаги / Свободный текст» в форме рецепта
- Нумерованные шаги в карточке рецепта
- Стили `.segmented`, `.segmented button`, `.steps`, `.steps li`, `.steps li::before`
- Объектный формат `preparation: { mode, steps, text }` → plain string

### Добавлено:
- Mock-авторизация по email (без пароля)
- Экран входа (`LoginScreen`)
- Аватар с первой буквой email
- Меню аккаунта (`AccountMenu`)
- Персональные ключи localStorage: `recipebook.data.v1:{email}`
- `src/auth.js` — модуль авторизации
- `src/components/AccountMenu.jsx` — компонент аккаунта
- `UserIcon` SVG в `ui.jsx`

### Обновлено:
- `PRD.md` — добавлена mock-авторизация, убран переключатель шагов
- `DESIGN.md` — добавлены avatar, account-menu, login-screen, preparation-text
- `ARCHITECTURE.md` — создан, описывает фактическое устройство проекта

---

## Ссылки

- [shadcn/ui docs](https://ui.shadcn.com/docs)
- [Tailwind CSS v4 + Vite](https://tailwindcss.com/docs/v4-beta)
- PRD.md — актуальные требования
- DESIGN.md — визуальный стиль
- ARCHITECTURE.md — архитектурный обзор
