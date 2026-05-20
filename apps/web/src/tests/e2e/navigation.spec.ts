// TESTING.md §E2E — Navigasyon ve korumalı sayfa testleri
import { test, expect } from '@playwright/test'

test.describe('Navigasyon ve Korumalı Sayfalar', () => {
  test('Oturum açılmadan /generate erişimi /login\'e yönlendirir', async ({ page }) => {
    await page.goto('/generate')
    await expect(page).toHaveURL(/.*login/)
  })

  test('Oturum açılmadan /orders/new erişimi /login\'e yönlendirir', async ({ page }) => {
    await page.goto('/orders/new')
    await expect(page).toHaveURL(/.*login/)
  })

  test('Login sayfası register linkine sahip', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('link', { name: /kayıt/i })).toBeVisible()
  })

  test('Register sayfası yüklenebilir', async ({ page }) => {
    await page.goto('/register')
    // 200 veya login'e yönlendir — sayfa yüklenmeli
    await expect(page).not.toHaveURL(/.*error/)
  })
})
