import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

// Настоящий вход в Supabase в тестах не вызываем: подменяем модуль auth.js.
vi.mock('../auth.js', () => ({
  signInWithPassword: vi.fn(),
}))

import { signInWithPassword } from '../auth.js'
import LoginScreen from './LoginScreen.jsx'

function setup() {
  const onLogin = vi.fn()
  const user = userEvent.setup()
  render(<LoginScreen onLogin={onLogin} />)
  return { user, onLogin }
}

describe('Экран входа', () => {
  beforeEach(() => {
    signInWithPassword.mockReset()
  })

  it('при верных данных вызывает вход и передаёт email', async () => {
    signInWithPassword.mockResolvedValue({ error: null })
    const { user, onLogin } = setup()

    await user.type(screen.getByLabelText('Email'), 'Test@Example.test')
    await user.type(screen.getByLabelText('Пароль'), 'secret-password')
    await user.click(screen.getByRole('button', { name: 'Войти' }))

    expect(signInWithPassword).toHaveBeenCalledWith('Test@Example.test', 'secret-password')
    expect(onLogin).toHaveBeenCalledWith('test@example.test')
  })

  it('показывает ошибку при неверном пароле и остаётся на экране входа', async () => {
    signInWithPassword.mockResolvedValue({ error: { message: 'Invalid login credentials' } })
    const { user, onLogin } = setup()

    await user.type(screen.getByLabelText('Email'), 'test@example.test')
    await user.type(screen.getByLabelText('Пароль'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Войти' }))

    expect(await screen.findByText('Неверный email или пароль')).toBeVisible()
    expect(onLogin).not.toHaveBeenCalled()
  })

  it('не отправляет запрос, если email указан без @', async () => {
    const { user } = setup()

    await user.type(screen.getByLabelText('Email'), 'not-an-email')
    await user.type(screen.getByLabelText('Пароль'), 'whatever')
    await user.click(screen.getByRole('button', { name: 'Войти' }))

    expect(screen.getByText('Введите корректный email')).toBeVisible()
    expect(signInWithPassword).not.toHaveBeenCalled()
  })

  it('просит ввести пароль, если он пустой', async () => {
    const { user } = setup()

    await user.type(screen.getByLabelText('Email'), 'test@example.test')
    await user.click(screen.getByRole('button', { name: 'Войти' }))

    expect(screen.getByText('Введите пароль')).toBeVisible()
    expect(signInWithPassword).not.toHaveBeenCalled()
  })
})
