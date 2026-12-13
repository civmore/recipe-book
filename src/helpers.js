// Мелкие чистые функции, общие для формы, списка и карточки.

export const SOURCE_TYPES = ['instagram', 'tiktok', 'youtube', 'site', 'none']

export const SOURCE_LABELS = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  site: 'Сайт',
  none: '',
}

export function makeId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function nowIso() {
  return new Date().toISOString()
}

// Принимаем и «https://…», и «instagram.com/p/x» (дописываем схему).
// Возвращаем нормализованный href или null, если это не похоже на адрес.
export function normalizeUrl(value) {
  const raw = String(value || '').trim()
  if (!raw) return null
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`
  try {
    const url = new URL(withScheme)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    if (!url.hostname.includes('.')) return null
    return url.href
  } catch {
    return null
  }
}

// Тип источника определяется по домену ссылки (см. PRD, раздел 6).
export function detectSource(url) {
  if (!url) return { sourceType: 'none', sourceDomain: null }
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, '')
    if (host === 'instagram.com' || host.endsWith('.instagram.com') || host === 'instagr.am') {
      return { sourceType: 'instagram', sourceDomain: host }
    }
    if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) {
      return { sourceType: 'tiktok', sourceDomain: host }
    }
    if (host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtu.be') {
      return { sourceType: 'youtube', sourceDomain: host }
    }
    return { sourceType: 'site', sourceDomain: host }
  } catch {
    return { sourceType: 'none', sourceDomain: null }
  }
}

// Извлекает домен из ссылки для показа в карточке
export function getDomain(url) {
  if (!url) return null
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, '')
    return host
  } catch {
    return null
  }
}

// Строки из textarea: убираем пустые, а также нумерацию и маркеры,
// если пользователь вставил готовый список из заметок.
export function splitLines(value) {
  return String(value || '')
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-–—•*]|\d+[.)])\s+/, '').trim())
    .filter(Boolean)
}

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

function toDate(iso) {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(iso) {
  const date = toDate(iso)
  return date ? dateFormatter.format(date) : ''
}

export function formatDateTime(iso) {
  const date = toDate(iso)
  return date ? dateTimeFormatter.format(date) : ''
}

export function plural(count, forms) {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return forms[0]
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1]
  return forms[2]
}