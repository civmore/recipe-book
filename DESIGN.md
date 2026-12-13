---
version: alpha
name: Книга рецептов
description: Яркий, дружелюбный и плоский стиль для личной книги рецептов. Розовый фон, кремовые карточки, лаймовые акценты и тёмный графит для текста. Вдохновлён референсом с Space Grotesk, но без калорий, рейтингов, сложности, времени и категорий.
colors:
  background: "#F8D6EA"
  surface: "#F6FBDE"
  surface-lavender: "#E9CDF5"
  surface-peach: "#F9B98F"
  surface-sky: "#C4E2F7"
  ink: "#313131"
  ink-muted: "#5C5C5C"
  accent-lime: "#D4E95A"
  accent-red: "#F5302E"
  accent-red-strong: "#D91F1F"
  border: "#313131"
  overlay: "rgba(49, 49, 49, 0.45)"
typography:
  display:
    fontFamily: Space Grotesk, Onest, system-ui, sans-serif
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.02em
  title:
    fontFamily: Space Grotesk, Onest, system-ui, sans-serif
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.2
  row-title:
    fontFamily: Space Grotesk, Onest, system-ui, sans-serif
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.25
  section:
    fontFamily: Space Grotesk, Onest, system-ui, sans-serif
    fontSize: 20px
    fontWeight: 500
    lineHeight: 1.3
  body:
    fontFamily: Space Grotesk, Onest, system-ui, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: Space Grotesk, Onest, system-ui, sans-serif
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.35
  button:
    fontFamily: Space Grotesk, Onest, system-ui, sans-serif
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1
rounded:
  sm: 12px
  md: 20px
  lg: 28px
  pill: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px
components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    padding: 16px
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    height: 48px
    padding: 12px
  button-accent:
    backgroundColor: "{colors.accent-lime}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    height: 48px
    padding: 12px
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    height: 48px
    padding: 12px
  button-danger:
    backgroundColor: "{colors.accent-red-strong}"
    textColor: "{colors.surface}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    height: 48px
    padding: 12px
  tab:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    height: 44px
    padding: 12px
  tab-active:
    backgroundColor: "{colors.accent-lime}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    height: 44px
    padding: 12px
  search-input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    height: 48px
    padding: 12px
  text-input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    height: 48px
    padding: 12px
  recipe-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.row-title}"
    rounded: "{rounded.md}"
    padding: 12px
  recipe-row-archived:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.row-title}"
    rounded: "{rounded.md}"
    padding: 12px
  thumbnail:
    backgroundColor: "{colors.surface-lavender}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    size: 56px
  recipe-card:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: 16px
  source-link:
    backgroundColor: "{colors.surface-sky}"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    height: 32px
    padding: 8px
  comment:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: 12px
  preparation-text:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    whiteSpace: "pre-wrap"
  modal:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
  favorite-icon-active:
    textColor: "{colors.accent-red}"
    size: 44px
  avatar:
    backgroundColor: "{colors.accent-lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: 36px
    typography: "{typography.caption}"
    fontWeight: 700
  account-menu:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: 20px
  login-screen:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
---

## Overview

Два референса:

1. **Визуальный стиль** — яркий плоский дизайн с Space Grotesk, лаймовыми и красными акцентами на кремовом фоне, крупные скругления. Определяет палитру, типографику, настроение и стиль компонентов.
2. **Компоновка** — веб-приложение рецептов: верхняя навигация (шапка с названием, кнопкой добавления и аватаром), двухколоночная страница рецепта (список слева, карточка справа), панель комментариев внизу карточки. Определяет только структуру и расположение блоков.

Книга рецептов должна ощущаться как весёлая личная записная книжка: тёплый розовый фон, кремовые «листы» и пара ярких пятен лайма. Интерфейс плоский и крупный, как стикеры. Из референса сознательно не переносятся: калории и БЖУ, рейтинг, сложность, время готовки, категории с картинками еды, иллюстрации шефа. Эти данные в приложении не вводятся (см. PRD.md, функции v1).

Приоритет всегда за понятностью и удобством, потом за стилем. Основной сценарий: войти, добавить рецепт, найти его, открыть, написать заметку, отправить в архив.

## Colors

- **background `#F8D6EA`** — розовый фон страницы и карточки рецепта.
- **surface `#F6FBDE`** — кремовые поверхности: строки списка, поля ввода, комментарии, неактивные вкладки.
- **ink `#313131`** — основной цвет текста, основной кнопки, номеров шагов и обводок.
- **ink-muted `#5C5C5C`** — второстепенный текст (даты, подписи, архивные строки). Контраст с кремовым и розовым не ниже 4,5:1.
- **accent-lime `#D4E95A`** — главный акцент: активная вкладка, кнопка «Добавить», аватар.
- **accent-red `#F5302E`** — только для сердечка избранного и небольших декоративных пятен. Белый текст на этом красном не читается (контраст ниже 4,5:1), поэтому текст на красном делать только на `accent-red-strong`.
- **accent-red-strong `#D91F1F`** — фон кнопки «В архив» и других предупреждающих действий с кремовым текстом.
- **surface-lavender, surface-peach, surface-sky** — спокойные пастельные цвета для заглушек фото и значка ссылки на источник. Заглушки по очереди используют эти три цвета и лайм, чтобы список не был однотонным.
- **overlay** — затемнение под окном добавления и карточкой.

Примечание для разработчика: в референсе подпись у красного образца `#F79ACC` не совпадает с самим красным цветом. Здесь красный взят приблизительно с картинки (`#F5302E`), оттенок можно уточнить.

## Typography

Шрифт из референса — Space Grotesk (Google Fonts). Он не содержит кириллицу, поэтому в стеке рядом стоит Onest (тоже Google Fonts, есть кириллица): латиница и цифры отрисуются Space Grotesk, русские буквы Onest. Нужно подключить оба шрифта и проверить, что русский текст выглядит ровно.

- **display** — название приложения в шапке, 32 px, жирный.
- **title** — название рецепта в карточке, 24 px, жирный.
- **row-title** — название рецепта в списке, 18 px, полужирный.
- **section** — заголовки блоков в карточке («Ингредиенты:», «Приготовление:», «Комментарии:»), 20 px, с двоеточием на конце, как в референсе.
- **body** — основной текст, 16 px (на телефоне не меньше 16, чтобы iPhone не увеличивал страницу при вводе).
- **caption** — даты, домен ссылки, подсказки, 13 px.
- **button** — подписи кнопок и вкладок, 16 px, полужирный.

Регистр обычный, без капса. Заголовки блоков заканчиваются двоеточием.

## Layout

- Основа: сетка 4 px. Отступы: xs 4, sm 8, md 12, lg 16, xl 24, xxl 32.
- На экранах ≥ 1024 px — двухколоночная компоновка: слева `.recipe-list-pane` (список рецептов), справа `.card-pane` (карточка рецепта или заглушка «Выберите рецепт, чтобы увидеть детали»). Контейнер `.app` центрируется, максимальная ширина ~1200 px. Строка списка подсвечивается классом `is-active`, когда её карточка открыта в `.card-pane`.
- На узких экранах (< 1024 px) — одноколоночная страница: список сверху, карточка рецепта открывается поверх списка как Dialog (`modal--card`) на весь экран.
- Все зоны нажатия не меньше 44 × 44 px.
- Шапка: название приложения слева, кнопка «Добавить» и аватар справа. Ниже строка поиска, затем вкладки «Все / Избранное / Архив» в ряд, затем список.
- Строки списка идут друг под другом с отступом 8 px.
- Карточка рецепта и окно добавления на телефоне открываются во весь экран (Dialog), на компьютере окно добавления — по центру как лист (`modal--sheet`), карточка — в правой колонке `.card-pane`.
- В карточке блоки идут сверху вниз: фото, название, ссылка на оригинал, ингредиенты, приготовление, комментарии, действия.
- Экран входа: центрированная карточка на розовом фоне.

## Elevation & Depth

Интерфейс плоский. Глубина создаётся цветом поверхностей (кремовый на розовом) и контрастной обводкой, а не тенями.

- Тени не используются.
- Для выделенных блоков допустима обводка 2 px цвета `border` (по аналогии с таблицей в референсе).
- Окна и карточка поверх списка сопровождаются затемнением `overlay`.

## Shapes

Все формы мягкие и крупные.

- Кнопки, вкладки, поиск, ссылка на источник: полностью скруглённые (`pill`).
- Строки списка: 20 px. Карточка рецепта и окна: 28 px. Поля ввода и миниатюры: 12 px.
- Аватар: полностью скруглённый (50%).
- Один «стикерный» акцент на экран допускается: небольшая надпись в пустом состоянии с наклоном 2° (как «Cook smarter not harder» в референсе). Больше одного наклонного элемента на экране не делать.

## Components

- **Кнопка «Добавить»**: лаймовая (`button-accent`), одна на экран.
- **Основная кнопка** («Сохранить»): графитовая (`button-primary`).
- **Вкладки**: неактивные кремовые, активная лаймовая, шрифт одинаковый, чтобы ширина не прыгала.
- **Строка рецепта**: кремовая плашка, слева миниатюра 56 × 56 (фото или цветная заглушка с первой буквой названия), по центру название.
- **Сердечко**: контурное графитовое, активное залито красным `accent-red`. У архивных рецептов не показывается.
- **Ссылка на оригинал**: голубая плашка `source-link` с цепочкой-иконкой и доменом, без логотипов соцсетей.
- **Приготовление**: plain text с `white-space: pre-wrap` (сохраняются переносы строк). Нумерованные шаги не используются.
- **Комментарии**: кремовые плашки с датой в `caption`, новые сверху.
- **Архивные строки**: тот же вид, текст `ink-muted`, без сердечка.
- **Пустые состояния**: короткий текст по центру и один стикерный акцент.
- **Окна и карточка**: розовый фон, скругление 28 px, затемнение под ними.
- **Аватар**: круг 36 × 36, фон `accent-lime`, текст `ink`, жирная первая буква email.
- **Меню аккаунта**: кремовая карточка с email пользователя и кнопкой «Выйти».
- **Экран входа**: розовый фон, центрированная карточка с заголовком. Два шага: шаг 1 — поле email + кнопка «Получить код»; шаг 2 — поле кода + кнопка «Войти» + плашка «Демо-код: XXXXXX» + ссылки «Изменить почту» и «Отправить код заново». Под формой — подпись мелким серым текстом (caption, `ink-muted`): «Демо-вход: личность не проверяется, защита данных не гарантируется.»

## Do's and Don'ts

Делать:
- Держать фон розовым, а карточки и поля кремовыми.
- Использовать лайм как единственный яркий акцент на экране (активная вкладка, кнопка «Добавить», аватар).
- Проверять контраст: графитовый текст на любом цвете палитры, кремовый только на графитовом или `accent-red-strong`.
- Делать зоны нажатия не меньше 44 × 44 px и шрифт полей не меньше 16 px.
- Показывать заглушку вместо сломанной картинки.

Не делать:
- Никаких теней и градиентов.
- Не показывать калории, БЖУ, рейтинг, сложность, время готовки, категории и иконки соцсетей.
- Не ставить белый текст на красный `accent-red`, не использовать красный для обычного текста.
- Не использовать больше одной лаймовой кнопки на экране.
- Не писать текст капсом и не делать мелкий текст (меньше 13 px).
- Не менять функции, тексты и хранение данных ради стиля.

## Реализация (shadcn/ui)

Цветовые и скругления из этого файла сопоставляются с переменными темы shadcn/ui: `--background` = background, `--foreground` = ink, `--card` и `--popover` = surface, `--primary` = ink (основная кнопка), `--accent` = accent-lime, `--destructive` = accent-red-strong, `--muted-foreground` = ink-muted, `--border` = border, `--radius` = 20px. Тёмную тему в первой версии не делаем.
