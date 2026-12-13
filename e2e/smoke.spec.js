import { expect, test } from '@playwright/test'

// Данные отдельного тестового аккаунта берутся из переменных окружения.
// В код и в журнал они не попадают.
const email = process.env.SMOKE_TEST_EMAIL
const password = process.env.SMOKE_TEST_PASSWORD

async function login(page, userEmail, userPassword) {
  await page.goto('./')
  await page.getByLabel('Email').fill(userEmail)
  await page.getByLabel('Пароль').fill(userPassword)
  await page.getByRole('button', { name: 'Войти' }).click()
}

test('неверный пароль показывает ошибку и не пускает в приложение', async ({ page }) => {
  await login(page, 'nobody@example.test', 'wrong-password-123')

  await expect(page.getByText('Неверный email или пароль')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Войти' })).toBeVisible()
})

test('вход, добавление рецепта и сохранение после обновления страницы', async ({ page }) => {
  test.skip(!email || !password, 'Не заданы SMOKE_TEST_EMAIL и SMOKE_TEST_PASSWORD')

  const title = `Smoke ${Date.now()}`

  await login(page, email, password)
  const addButton = page.getByRole('button', { name: 'Добавить', exact: true })
  await expect(addButton).toBeVisible()

  await addButton.click()
  await page.getByLabel(/Название/).fill(title)
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click()

  await expect(page.getByText('Рецепт добавлен')).toBeVisible()
  await expect(page.getByText(title).first()).toBeVisible()

  await page.reload()
  await expect(page.getByText(title).first()).toBeVisible()
})
