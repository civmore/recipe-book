import { useEffect, useRef, useState } from 'react'
import { signInWithPassword } from '../auth.js'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

/* ===== Экран входа: email + пароль ===== */

export default function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const emailRef = useRef(null)

  useEffect(() => {
    emailRef.current?.focus()
  }, [])

  async function handleLogin(event) {
    event.preventDefault()
    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Введите корректный email')
      return
    }
    if (!password) {
      setError('Введите пароль')
      return
    }
    setLoading(true)
    setError('')
    const { error: authError } = await signInWithPassword(trimmedEmail, password)
    setLoading(false)
    if (authError) {
      setError('Неверный email или пароль')
      return
    }
    onLogin(trimmedEmail.toLowerCase())
  }

  return (
    <div className="login">
      <div className="login-inner">
        <h1 className="login-title">Книга рецептов</h1>
        <p className="login-subtitle">Войдите, чтобы сохранить свои рецепты</p>

        <form className="login-form" onSubmit={handleLogin} noValidate>
          <label htmlFor="login-email">Email</label>
          <Input
            ref={emailRef}
            id="login-email"
            type="email"
            inputMode="email"
            value={email}
            placeholder="you@example.com"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'login-error' : undefined}
            onChange={(event) => {
              setEmail(event.target.value)
              if (error) setError('')
            }}
          />

          <label htmlFor="login-password">Пароль</label>
          <Input
            id="login-password"
            type="password"
            value={password}
            placeholder="••••••••"
            aria-invalid={Boolean(error)}
            onChange={(event) => {
              setPassword(event.target.value)
              if (error) setError('')
            }}
          />

          {error ? (
            <p className="field-error" id="login-error">
              {error}
            </p>
          ) : null}

          <Button variant="default" type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Входим…' : 'Войти'}
          </Button>
        </form>
      </div>
    </div>
  )
}
