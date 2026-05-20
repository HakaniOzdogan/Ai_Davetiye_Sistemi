// TESTING.md §E2E — Kritik senaryolar
import { test, expect } from '@playwright/test'

test.describe('Kimlik Doğrulama', () => {
  test('Giriş sayfası yüklenebilir', async ({ page }) => {
    await page.goto('/login')
    // Sayfada birden fazla "DavetiyeAI" elementi olabileceği için ilkini hedefliyoruz
    await expect(page.getByText('DavetiyeAI').first()).toBeVisible()
    await expect(page.getByLabel('Telefon numarası')).toBeVisible()
    await expect(page.getByLabel('Şifre')).toBeVisible()
  })

  test('Hatalı giriş hata mesajı gösterir', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Telefon numarası').fill('+905001111111')
    await page.getByLabel('Şifre').fill('yanliksifre')
    await page.getByRole('button', { name: 'Giriş Yap' }).click()
    // Gerçek hata mesajı kısmi eşleşme ile aranıyor
    await expect(page.getByText('Telefon numarası veya şifre hatalı', { exact: false })).toBeVisible({ timeout: 8000 })
  })

  test('Oturum açılmadan /orders erişimi /login\'e yönlendirir', async ({ page }) => {
    await page.goto('/orders')
    await expect(page).toHaveURL(/.*login/)
  })
})
