import { makeId, nowIso, normalizeUrl } from './helpers.js'

export const STORAGE_KEY = 'recipebook.data.v1'
const PERSONAL_KEY_PREFIX = 'recipebook.data.v1:'
const BROKEN_BACKUP_PREFIX = 'recipebook.data.v1.broken.'

// Персональный ключ для каждого email
export function getStorageKey(email) {
  return `${PERSONAL_KEY_PREFIX}${email}`
}

function emptyData() {
  return { version: 1, recipes: [] }
}

function normalizeComment(comment) {
  if (!comment || typeof comment !== 'object') return null
  const text = typeof comment.text === 'string' ? comment.text.trim() : ''
  if (!text) return null
  return {
    id: typeof comment.id === 'string' && comment.id ? comment.id : makeId(),
    text,
    createdAt: typeof comment.createdAt === 'string' && comment.createdAt ? comment.createdAt : nowIso(),
  }
}

function normalizeRecipe(recipe) {
  if (!recipe || typeof recipe !== 'object') return null
  const sourceUrl = typeof recipe.sourceUrl === 'string' && recipe.sourceUrl ? recipe.sourceUrl : null
  // sourceType/sourceDomain больше не используются, но старые рецепты могут их иметь — игнорируем

  // preparation: новый формат — plain string; старый — объект { mode, steps, text }
  let preparation = ''
  if (typeof recipe.preparation === 'string') {
    preparation = recipe.preparation
  } else if (recipe.preparation && typeof recipe.preparation === 'object') {
    // старый формат: извлекаем text или steps.join('\n')
    const mode = recipe.preparation.mode
    if (mode === 'text' && typeof recipe.preparation.text === 'string') {
      preparation = recipe.preparation.text
    } else if (Array.isArray(recipe.preparation.steps)) {
      preparation = recipe.preparation.steps
        .filter((s) => typeof s === 'string' && s.trim())
        .map((s) => s.trim())
        .join('\n')
    }
  }

  return {
    id: typeof recipe.id === 'string' && recipe.id ? recipe.id : makeId(),
    title: typeof recipe.title === 'string' && recipe.title.trim() ? recipe.title.trim() : 'Без названия',
    sourceUrl: recipe.sourceUrl ? normalizeUrl(recipe.sourceUrl) : null,
    imageUrl: typeof recipe.imageUrl === 'string' && recipe.imageUrl ? normalizeUrl(recipe.imageUrl) : null,
    ingredients: Array.isArray(recipe.ingredients)
      ? recipe.ingredients.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim())
      : [],
    preparation,
    isFavorite: Boolean(recipe.isFavorite),
    archived: Boolean(recipe.archived),
    archiveReason:
      typeof recipe.archiveReason === 'string' && recipe.archiveReason.trim()
        ? recipe.archiveReason.trim()
        : null,
    createdAt: typeof recipe.createdAt === 'string' && recipe.createdAt ? recipe.createdAt : nowIso(),
    updatedAt: typeof recipe.updatedAt === 'string' && recipe.updatedAt ? recipe.updatedAt : nowIso(),
    comments: Array.isArray(recipe.comments)
      ? recipe.comments.map(normalizeComment).filter(Boolean)
      : [],
  }
}

export function normalizeData(parsed) {
  const recipes = Array.isArray(parsed?.recipes) ? parsed.recipes : []
  return { version: 1, recipes: recipes.map(normalizeRecipe).filter(Boolean) }
}

// Возвращает данные и предупреждение. Битый JSON не стираем молча:
// сохраняем копию исходной строки в отдельный ключ и начинаем с пустого списка.
// email — персональный ключ для localStorage.
export function loadData(email) {
  const key = getStorageKey(email)
  let raw = null
  try {
    raw = window.localStorage.getItem(key)
  } catch {
    return {
      data: emptyData(),
      warning: 'Браузер не даёт доступ к хранилищу — изменения не сохранятся.',
    }
  }
  if (!raw) return { data: emptyData(), warning: null }
  try {
    return { data: normalizeData(JSON.parse(raw)), warning: null }
  } catch {
    try {
      window.localStorage.setItem(`${BROKEN_BACKUP_PREFIX}${Date.now()}`, raw)
    } catch {
      // копию сохранить не удалось — главное не упасть
    }
    return {
      data: emptyData(),
      warning: 'Сохранённые данные были повреждены. Начали с пустого списка, копия исходных данных осталась в браузере.',
    }
  }
}

// Возвращает текст ошибки или null. Весь список пишется после каждого изменения.
export function saveData(recipes, email) {
  const key = getStorageKey(email)
  try {
    window.localStorage.setItem(key, JSON.stringify({ version: 1, recipes }))
    return null
  } catch {
    return 'Не удалось сохранить: хранилище браузера недоступно или переполнено.'
  }
}