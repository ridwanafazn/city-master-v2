import { expect, test, type Page } from '@playwright/test'
import { createPlan, signUp } from './steps'

async function makeGuestPlan(page: Page): Promise<void> {
  await page.goto('/')
  await page.locator('form button[type="submit"]').click()
  await expect(page).toHaveURL(/dashboard/, { timeout: 15_000 })
  await expect(page.locator('.exercise-table tbody th').first()).toBeVisible()
}

test('a program made before signing up can be saved to the account', async ({ page }) => {
  await makeGuestPlan(page)
  const names = await page.locator('.exercise-table tbody th').allInnerTexts()

  await signUp(page, 'tamu')
  await expect(page).toHaveURL(/\/app$/)
  await page.getByRole('button', { name: 'Simpan program' }).click()
  await expect(page.getByRole('heading', { name: 'Program pertama', level: 1 })).toBeVisible()
  for (const name of names) await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()

  await page.goto('/app')
  await expect(page.getByText('Program sebelum daftar')).toHaveCount(0)
})

test('a guest program is not offered when the profile has a new injury', async ({ page }) => {
  await makeGuestPlan(page)
  await signUp(page, 'tamu-lutut', 'Knee')
  await expect(page.getByRole('button', { name: 'Buat program baru' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Simpan program' })).toHaveCount(0)
})

test('sent feedback shows up in the history', async ({ page }) => {
  await signUp(page, 'masukan')
  await createPlan(page, 'Plan masukan')
  await page.getByLabel('Komentar').fill('Istirahatnya kurang lama')
  await page.getByRole('button', { name: 'Kirim feedback' }).click()
  await expect(page.getByText('Feedback terkirim.')).toBeVisible()

  await page.goto('/app/account')
  await page.getByRole('link', { name: 'Riwayat masukan' }).click()
  await expect(page.getByText('Istirahatnya kurang lama')).toBeVisible()
})

test.describe('installed app', () => {
  test.use({ serviceWorkers: 'allow' })

  test('opens without a connection and never stores page addresses', async ({ page, context }) => {
    await page.goto('/')
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
    await page.goto('/auth/reset-password?token=rahasia')
    await page.goto('/')
    await expect(page.locator('main h1')).toBeVisible()

    const cached = await page.evaluate(async () => {
      const cache = await caches.open('jymz-v1')
      return (await cache.keys()).map((request) => new URL(request.url).pathname + new URL(request.url).search)
    })
    expect(cached).toContain('/')
    expect(cached.filter((path) => !/^\/$|^\/(assets|fonts|icons)\//.test(path))).toEqual([])

    await context.setOffline(true)
    await page.reload()
    await expect(page.locator('main h1')).toBeVisible()
  })
})
