import { execFileSync } from 'node:child_process'
import { expect, test } from '@playwright/test'
import { fakeNeonAuth } from './auth'
import { createPlan, signUp } from './steps'

test('a visitor can reset a forgotten password', async ({ page }) => {
  await fakeNeonAuth(page)
  await page.goto('/auth/sign-in')
  await page.getByRole('link', { name: 'Lupa password?' }).click()
  await expect(page.getByRole('heading', { name: 'Lupa password' })).toBeVisible()
  await page.getByLabel('Email').fill('budi@example.com')
  const request = page.waitForRequest('**/request-password-reset')
  await page.getByRole('button', { name: 'Kirim tautan' }).click()
  expect((await request).postDataJSON()).toEqual({
    email: 'budi@example.com',
    redirectTo: 'http://127.0.0.1:5199/auth/reset-password',
  })
  await expect(page.getByRole('status')).toContainText('tautan reset sudah dikirim')

  await page.goto('/auth/reset-password?token=good-token')
  await page.getByLabel('Password baru', { exact: false }).first().fill('rahasia-456')
  await page.getByLabel('Ulangi password baru').fill('beda-sekali')
  await page.getByRole('button', { name: 'Simpan password' }).click()
  await expect(page.getByText('Password belum sama.')).toBeVisible()
  await page.getByLabel('Ulangi password baru').fill('rahasia-456')
  await page.getByRole('button', { name: 'Simpan password' }).click()
  await expect(page).toHaveURL(/\/auth\/sign-in/)
  await expect(page.getByText('Password baru tersimpan')).toBeVisible()
})

test('an expired reset link asks for a new one', async ({ page }) => {
  await fakeNeonAuth(page)
  await page.goto('/auth/reset-password?error=INVALID_TOKEN')
  await expect(page.getByRole('alert')).toContainText('kedaluwarsa')
  await expect(page.getByRole('button', { name: 'Kirim tautan' })).toBeVisible()

  await page.goto('/auth/reset-password?token=old-token')
  await page.getByLabel('Password baru', { exact: false }).first().fill('rahasia-456')
  await page.getByLabel('Ulangi password baru').fill('rahasia-456')
  await page.getByRole('button', { name: 'Simpan password' }).click()
  await expect(page.getByRole('alert')).toContainText('kedaluwarsa')
  await page.getByRole('link', { name: 'Minta tautan baru' }).click()
  await expect(page.getByRole('button', { name: 'Kirim tautan' })).toBeVisible()
})

test('an admin can handle a safety report, other users cannot', async ({ page }) => {
  await signUp(page, 'admin')
  await createPlan(page, 'Plan laporan')
  const form = page.getByRole('region', { name: 'Laporkan latihan tidak aman' })
  await form.getByLabel('Alasan').fill('Siku terasa nyeri tajam.')
  await form.getByRole('button', { name: 'Kirim laporan' }).click()
  await expect(form.getByRole('status')).toContainText('terkirim')

  await page.goto('/app/admin/safety')
  await expect(page.getByRole('alert')).toContainText('tidak punya akses admin')

  await page.goto('/app/account')
  await expect(page.getByRole('link', { name: 'Laporan keamanan' })).toHaveCount(0)
  await page.getByText('Detail teknis').click()
  const userRow = page.locator('.identity-list div').filter({ hasText: 'ID pengguna' })
  const userId = await userRow.locator('dd').innerText()
  execFileSync(process.env.E2E_PYTHON!, ['scripts/grant_admin.py', userId], {
    cwd: process.env.E2E_BACKEND_DIR,
    env: { ...process.env, DATABASE_URL: process.env.E2E_DATABASE_URL, ENVIRONMENT: 'test' },
  })

  await page.getByRole('button', { name: 'Muat ulang' }).click()
  await page.getByRole('link', { name: 'Laporan keamanan' }).click()
  await expect(page.getByText('Siku terasa nyeri tajam.')).toBeVisible()
  await page.getByRole('button', { name: 'Selesaikan' }).click()
  await expect(page.getByText('Tulis alasan singkat dulu.')).toBeVisible()
  await page.getByLabel('Catatan admin').fill('Latihan sudah dicek.')
  await page.getByRole('button', { name: 'Selesaikan' }).click()
  await expect(page.getByText('Tidak ada laporan')).toBeVisible()
  await page.getByText('Selesai', { exact: true }).click()
  await expect(page.getByText('Catatan admin. Latihan sudah dicek.')).toBeVisible()
})

test('a plan for a knee injury has no running or jumping', async ({ page }) => {
  await signUp(page, 'lutut', 'Lutut')
  await createPlan(page, 'Plan lutut')
  await expect(page.getByText(/^Hari \d diganti dari .+ karena cedera\.$/)).toBeVisible()

  // The shared page must not reveal the injury.
  await page.getByRole('button', { name: 'Buat tautan' }).click()
  const shared = await page.context().newPage()
  await shared.goto(await page.getByLabel('Tautan', { exact: true }).inputValue())
  await expect(shared.getByRole('heading', { name: 'Plan lutut' })).toBeVisible()
  await expect(shared.getByText(/cedera/)).toHaveCount(0)
  await shared.close()
  // "stationary bike run" is cycling, which is fine for a knee injury.
  await expect(page.getByText(/(?<!bike )\brun\b|\b(jump|jumping|burpee|skips|butt kicks)\b/i)).toHaveCount(0)
})
