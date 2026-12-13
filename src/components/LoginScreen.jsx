import { useEffect, useRef, useState } from 'react'
import { normalizeEmail, validateEmail, generateCode, storeCode, verifyCode, clearCode, setAuth } from '../auth.js'
import { nowIso } from '../helpers.js'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

/* ===== Экран входа с кодом из письма ===== */

export default function LoginScreen({ onLogin }) {
  const [step, setStep] = useState('email') // 'email' | 'code'
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [demoCode, setDemoCode] = useState(null)
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [step])

  function handleSendCode(event) {
    event.preventDefault()
    const normalized = normalizeEmail(email)
    if (!validateEmail(normalized)) {
      setError('Введите корректный email')
      return
    }
    setError('')
    const generated = generateCode()
    storeCode(normalized, generated)
    setDemoCode(generated)
    setStep('code')
    setCode('')
  }

  function handleVerifyCode(event) {
    event.preventDefault()
    const normalized = normalizeEmail(email)
    if (!verifyCode(normalized, code)) {
      setError('Неверный код')
      return
    }
    setError('')
    setAuth({ email: normalized, registeredAt: nowIso() })
    setDemoCode(null)
    onLogin(normalized)
  }

  function handleResend() {
    const normalized = normalizeEmail(email)
    clearCode()
    const generated = generateCode()
    storeCode(normalized, generated)
    setDemoCode(generated)
    setCode('')
    setError('')
  }

  function handleChangeEmail() {
    clearCode()
    setDemoCode(null)
    setStep('email')
    setCode('')
    setError('')
  }

  function handleCodeInput(value) {
    // только цифры
    const digits = value.replace(/[^0-9]/g, '')
    setCode(digits)
    if (error) setError('')
  }

  /* ---- Шаг 1: email ---- */
  if (step === 'email') {
    return (
      <div className="login">
        <div className="login-inner">
          <h1 className="login-title">Книга рецептов</h1>
          <p className="login-subtitle">Войдите, чтобы сохранить свои рецепты</p>

          <form className="login-form" onSubmit={handleSendCode} noValidate>
            <label htmlFor="login-email">Email</label>
            <Input
              id="login-email"
              ref={inputRef}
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
            {error ? (
              <p className="field-error" id="login-error">
                {error}
              </p>
            ) : null}
            <Button variant="default" type="submit" className="login-btn">
              Получить код
            </Button>
          </form>

          <p className="login-note">Демо-вход: личность не проверяется, защита данных не гарантируется.</p>
        </div>
      </div>
    )
  }

  /* ---- Шаг 2: код ---- */
  return (
    <div className="login">
      <div className="login-inner">
        <h1 className="login-title">Книга рецептов</h1>
        <p className="login-subtitle">Введите код из письма</p>

        {demoCode ? (
          <div className="demo-code-banner" aria-live="polite">
            Демо-код:{' '}
            <strong className="demo-code-value">{demoCode}</strong>
          </div>
        ) : null}

        <form className="login-form" onSubmit={handleVerifyCode} noValidate>
          <label htmlFor="login-code">Код из письма</label>
          <Input
            id="login-code"
            ref={inputRef}
            type="text"
            inputMode="numeric"
            maxLength={6}
            pattern="[0-9]*"
            value={code}
            placeholder="000000"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'code-error' : undefined}
            onChange={(event) => handleCodeInput(event.target.value)}
          />
          {error ? (
            <p className="field-error" id="code-error">
              {error}
            </p>
          ) : null}
          <Button variant="default" type="submit" className="login-btn" disabled={code.length !== 6}>
            Войти
          </Button>
        </form>

        <div className="login-links">
          <button type="button" className="login-link" onClick={handleChangeEmail}>
            Изменить почту
          </button>
          <span className="login-links-sep" aria-hidden="true">
            ·
          </span>
          <button type="button" className="login-link" onClick={handleResend}>
            Отправить код заново
          </button>
        </div>

        <p className="login-note">Демо-вход: личность не проверяется, защита данных не гарантируется.</p>
      </div>
    </div>
  )
}
