// Mock-авторизация: учебная заглушка без сервера и паролей.
// Данные пользователя хранятся в sessionStorage.
// Не обеспечивает реальную проверку личности.

const AUTH_KEY = 'recipebook.auth'

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase()
}

export function validateEmail(email) {
  const normalized = normalizeEmail(email)
  return normalized.length > 0 && normalized.includes('@')
}

export function getAuth() {
  try {
    const raw = window.sessionStorage.getItem(AUTH_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function setAuth(user) {
  try {
    window.sessionStorage.setItem(AUTH_KEY, JSON.stringify(user))
  } catch {
    // sessionStorage недоступен — молча игнорируем
  }
}

export function clearAuth() {
  try {
    window.sessionStorage.removeItem(AUTH_KEY)
  } catch {
    // игнорируем
  }
}

export function hasAuth() {
  return getAuth() !== null
}

// ===== Код подтверждения (только в памяти) =====

const codeStore = new Map()

export function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export function storeCode(email, code) {
  codeStore.set(email, code)
}

export function verifyCode(email, code) {
  const expected = codeStore.get(email)
  if (expected && code.trim() === expected) {
    codeStore.delete(email)
    return true
  }
  return false
}

export function clearCode() {
  codeStore.clear()
}
