import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

// Вход и база в тестах подменены: настоящий Supabase не вызывается.
vi.mock('./auth.js', () => ({
  getSession: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
}))

vi.mock('./storage.js', () => ({
  loadData: vi.fn(),
  addRecipe: vi.fn(),
  updateRecipe: vi.fn(),
  addComment: vi.fn(),
  toggleFavorite: vi.fn(),
  archiveRecipe: vi.fn(),
  restoreRecipe: vi.fn(),
}))

import { getSession } from './auth.js'
import { addRecipe, loadData } from './storage.js'
import App from './App.jsx'

const savedRecipe = {
  id: 'recipe-1',
  userId: 'user-1',
  title: 'Борщ',
  sourceUrl: null,
  imageUrl: null,
  ingredients: [],
  preparation: '',
  isFavorite: false,
  archived: false,
  archiveReason: null,
  comments: [],
  createdAt: '2026-12-14T10:00:00.000Z',
  updatedAt: '2026-12-14T10:00:00.000Z',
}

describe('Сохранение рецепта в приложении', () => {
  beforeEach(() => {
    getSession.mockResolvedValue({
      data: { session: { user: { id: 'user-1', email: 'test@example.test' } } },
    })
    loadData.mockReset()
    loadData.mockResolvedValue([])
    addRecipe.mockReset()
  })

  it('после ответа сервера показывает сообщение об успехе и рецепт в списке', async () => {
    addRecipe.mockResolvedValue(savedRecipe)
    const user = userEvent.setup()
    render(<App />)

    await user.click(await screen.findByRole('button', { name: 'Добавить' }))
    await user.type(await screen.findByLabelText(/Название/), 'Борщ')
    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    expect(await screen.findByText('Рецепт добавлен')).toBeVisible()
    expect(screen.getByText('Борщ')).toBeVisible()
    expect(addRecipe).toHaveBeenCalledTimes(1)
  })

  it('при ошибке сохранения форма остаётся открытой с введённым названием', async () => {
    addRecipe.mockRejectedValue(new Error('network'))
    const user = userEvent.setup()
    render(<App />)

    await user.click(await screen.findByRole('button', { name: 'Добавить' }))
    await user.type(await screen.findByLabelText(/Название/), 'Борщ')
    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    expect(await screen.findByText('Не удалось добавить рецепт')).toBeVisible()
    expect(screen.getByLabelText(/Название/)).toHaveValue('Борщ')
  })

  it('при сбое загрузки списка предлагает повторить и после повтора показывает рецепты', async () => {
    loadData.mockRejectedValueOnce(new Error('network')).mockResolvedValueOnce([savedRecipe])
    const user = userEvent.setup()
    render(<App />)

    expect(await screen.findByText('Не удалось загрузить рецепты')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Повторить' }))

    expect(await screen.findByText('Борщ')).toBeVisible()
  })
})
