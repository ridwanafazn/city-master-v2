import { expect, type Page } from '@playwright/test'
import { fakeNeonAuth } from './auth'

/** Sign up and finish onboarding, optionally with an injury such as "Lutut". */
export async function signUp(page: Page, name: string, injury?: string): Promise<void> {
  await fakeNeonAuth(page)
  await page.goto('/auth/sign-up')
  await page.getByLabel('Nama tampilan').fill(name)
  await page.getByLabel('Email').fill(`${name}@example.com`)
  await page.getByLabel('Password').fill('rahasia-123')
  await page.getByRole('button', { name: 'Buat akun' }).click()

  await expect(page.getByRole('heading', { name: 'Siapkan profil' })).toBeVisible()
  for (const step of ['Alat', 'Cedera', 'Izin data', 'Tinjau']) {
    await page.getByRole('button', { name: 'Lanjut' }).click()
    await expect(page.getByRole('heading', { name: step, exact: true, level: 2 })).toBeVisible()
    if (step === 'Cedera' && injury) await page.getByText(injury, { exact: true }).click()
    if (step === 'Izin data' && injury) await page.getByText(', wajib untuk cedera').click()
  }
  await page.getByRole('button', { name: 'Simpan profil' }).click()
  await expect(page).toHaveURL(/\/app(\/account.*)?$/)
}

export async function createPlan(page: Page, title: string): Promise<void> {
  await page.goto('/app/plans/new')
  await page.getByLabel('Nama program').fill(title)
  await page.getByRole('button', { name: 'Buat program' }).click()
  await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible()
}
