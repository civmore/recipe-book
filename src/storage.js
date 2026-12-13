// Хранение рецептов: Supabase (таблица public.recipes).
// Все поля в camelCase внутри приложения, в Supabase отправляются в snake_case.

import { supabase } from './supabase.js'

/* ===== camelCase ↔ snake_case ===== */

const CAMEL_TO_SNAKE = {
  id: 'id',
  userId: 'user_id',
  title: 'title',
  sourceUrl: 'source_url',
  imageUrl: 'image_url',
  ingredients: 'ingredients',
  preparation: 'preparation',
  isFavorite: 'is_favorite',
  archived: 'archived',
  archiveReason: 'archive_reason',
  comments: 'comments',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
}

function toSnake(obj) {
  const out = {}
  for (const [key, value] of Object.entries(obj)) {
    const snakeKey = CAMEL_TO_SNAKE[key] ?? key
    out[snakeKey] = value
  }
  return out
}

function fromSnake(obj) {
  const out = {}
  for (const [key, value] of Object.entries(obj)) {
    const camelKey = Object.entries(CAMEL_TO_SNAKE)
      .find(([_, v]) => v === key)?.[0] ?? key
    out[camelKey] = value
  }
  return out
}

/* ===== Загрузка списка ===== */

export async function loadData(userId) {
  const { data, error } = await supabase
    .from('recipes')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data || []).map(fromSnake)
}

/* ===== Добавление рецепта ===== */

export async function addRecipe(recipe, userId) {
  const payload = {
    user_id: userId,
    title: recipe.title,
    source_url: recipe.sourceUrl || null,
    image_url: recipe.imageUrl || null,
    ingredients: recipe.ingredients || [],
    preparation: recipe.preparation || '',
    is_favorite: false,
    archived: false,
    archive_reason: null,
    comments: [],
  }
  const { data, error } = await supabase
    .from('recipes')
    .insert(payload)
    .select()
    .single()

  if (error) throw error
  return fromSnake(data)
}

/* ===== Обновление рецепта ===== */

export async function updateRecipe(id, recipe, userId) {
  const payload = {
    title: recipe.title,
    source_url: recipe.sourceUrl || null,
    image_url: recipe.imageUrl || null,
    ingredients: recipe.ingredients || [],
    preparation: recipe.preparation || '',
    updated_at: new Date().toISOString(),
  }
  const { data, error } = await supabase
    .from('recipes')
    .update(payload)
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) throw error
  return fromSnake(data)
}

/* ===== Добавление комментария ===== */

export async function addComment(recipeId, comment, userId) {
  const { data: existing, error: fetchErr } = await supabase
    .from('recipes')
    .select('comments')
    .eq('id', recipeId)
    .eq('user_id', userId)
    .single()

  if (fetchErr) throw fetchErr

  const currentComments = Array.isArray(existing?.comments) ? existing.comments : []
  const newComments = [comment, ...currentComments]

  const { error: updateErr } = await supabase
    .from('recipes')
    .update({ comments: newComments })
    .eq('id', recipeId)

  if (updateErr) throw updateErr
  return comment
}

/* ===== Избранное ===== */

export async function toggleFavorite(id, isFavorite, userId) {
  const payload = {
    is_favorite: isFavorite,
    updated_at: new Date().toISOString(),
  }
  const { error } = await supabase
    .from('recipes')
    .update(payload)
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw error
}

/* ===== Архив ===== */

export async function archiveRecipe(id, archiveReason, userId) {
  const payload = {
    archived: true,
    archive_reason: archiveReason || null,
    updated_at: new Date().toISOString(),
  }
  const { error } = await supabase
    .from('recipes')
    .update(payload)
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw error
}

/* ===== Восстановление из архива ===== */

export async function restoreRecipe(id, userId) {
  const payload = {
    archived: false,
    archive_reason: null,
    updated_at: new Date().toISOString(),
  }
  const { error } = await supabase
    .from('recipes')
    .update(payload)
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw error
}
