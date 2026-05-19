// TESTING.md §E2E — Kritik senaryolar
import { test, expect } from '@playwright/test'

test.describe('Kimlik Doğrulama', () => {
  test('Giriş sayfası yüklenebilir', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByText('DavetiyeAI')).toBeVisible()
    await expect(page.getByLabel('Telefon numarası')).toBeVisible()
    await expect(page.getByLabel('Şifre')).toBeVisible()
  })

  test('Hatalı giriş hata mesajı gösterir', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Telefon numarası').fill('+905001111111')
    await page.getByLabel('Şifre').fill('yanliksifre')
    await page.getByRole('button', { name: 'Giriş Yap' }).click()
    await expect(page.getByText('Telefon veya şifre hatalı')).toBeVisible({ timeout: 5000 })
  })

  test('Oturum açılmadan /orders erişimi /login\'e yönlendirir', async ({ page }) => {
    await page.goto('/orders')
    await expect(page).toHaveURL(/.*login/)
  })
})
