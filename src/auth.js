// Авторизация через Supabase (signInWithPassword).
// Данные сессии хранятся в localStorage браузера через Supabase Client.

import { supabase } from './supabase.js'

export function getSession() {
  return supabase.auth.getSession()
}

export function signInWithPassword(email, password) {
  return supabase.auth.signInWithPassword({ email, password })
}

export function signOut() {
  return supabase.auth.signOut()
}

export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange(callback)
}
