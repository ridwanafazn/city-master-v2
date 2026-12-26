import { expect, test } from '@playwright/test'
import { fakeNeonAuth } from './auth'

test('a new user signs up, creates a plan, trains and sees progress', async ({ page }) => {
  await fakeNeonAuth(page)

  await page.goto('/auth/sign-up')
  await page.getByLabel('Nama tampilan').fill('Budi')
  await page.getByLabel('Email').fill('budi@example.com')
  await page.getByLabel('Password').fill('rahasia-123')
  await page.getByRole('button', { name: 'Buat akun' }).click()

  await expect(page.getByRole('heading', { name: 'Siapkan profil' })).toBeVisible()
  for (const step of ['Equipment', 'Cedera', 'Consent', 'Review']) {
    await page.getByRole('button', { name: 'Lanjut' }).click()
    await expect(page.getByRole('heading', { name: step, exact: true, level: 2 })).toBeVisible()
  }
  await page.getByRole('button', { name: 'Simpan profil' }).click()
  await expect(page).toHaveURL(/\/app\/account/)

  await page.goto('/app/plans/new')
  await page.getByLabel('Nama plan').fill('Plan E2E')
  await page.getByRole('button', { name: 'Generate plan' }).click()
  await expect(page.getByRole('heading', { name: 'Plan E2E', level: 1 })).toBeVisible()

  await page.getByRole('button', { name: 'Mulai sesi' }).first().click()
  await expect(page).toHaveURL(/\/app\/workouts\/.+/)
  await page.getByLabel('Reps', { exact: true }).fill('10')
  await page.getByLabel('Beban (kg)').fill('20')
  await page.getByRole('button', { name: 'Catat set' }).click()
  await expect(page.getByText('1 set tercatat')).toBeVisible()
  await page.getByRole('button', { name: 'Selesaikan sesi' }).click()
  await page.getByRole('button', { name: 'Simpan sesi' }).click()
  await expect(page.getByRole('button', { name: 'Selesaikan sesi' })).toBeHidden()

  await page.goto('/app/progress')
  const stats = page.getByLabel('Ringkasan progres')
  await expect(stats.locator('div', { hasText: 'Sesi' }).locator('dd')).toHaveText('1')
  await expect(stats.locator('div', { hasText: 'Volume' }).locator('dd')).toContainText('200')
})

test('the app asks signed-out visitors to sign in', async ({ page }) => {
  await fakeNeonAuth(page)
  await page.goto('/app/plans')
  await expect(page).toHaveURL(/\/auth\/sign-in\?redirectTo=/)
})

test('a visitor gets a weekly plan without an account', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Tinggi (cm)').fill('170')
  await page.getByLabel('Berat (kg)').fill('65')
  await page.locator('form button[type="submit"]').click()
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 })
  await expect(page.getByRole('heading', { name: 'Hasil optimasi' })).toBeVisible()
  await expect(page.getByRole('tab').first()).toBeVisible()
})
