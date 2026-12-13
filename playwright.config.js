import { defineConfig } from '@playwright/test'

// Smoke-тест открывает сайт по адресу из SMOKE_BASE_URL.
// Локально: SMOKE_BASE_URL=https://ЛОГИН.github.io/recipe-book/ (с / на конце).
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.SMOKE_BASE_URL || 'http://127.0.0.1:5173/',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
})
