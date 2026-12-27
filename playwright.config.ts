import { existsSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { defineConfig, devices } from '@playwright/test'
import { AUTH_AUDIENCE, AUTH_ISSUER, AUTH_SECRET } from './e2e/auth'

const WEB_URL = 'http://127.0.0.1:5199'
const API_URL = 'http://127.0.0.1:8099'

// The suite runs the real backend. Point E2E_BACKEND_DIR at a fitness-rs-api checkout.
const backendDir = resolve(process.env.E2E_BACKEND_DIR ?? '../jymz-hardening')
const venvPython = join(backendDir, '.venv/Scripts/python.exe')
const python = process.env.E2E_PYTHON ?? (existsSync(venvPython) ? venvPython : 'python')
// Workers load this file again, so share one path through the environment.
process.env.E2E_DATABASE_URL ??= `sqlite+pysqlite:///${join(mkdtempSync(join(tmpdir(), 'jymz-e2e-')), 'e2e.db').replaceAll('\\', '/')}`
process.env.E2E_BACKEND_DIR = backendDir
process.env.E2E_PYTHON = python

export default defineConfig({
  testDir: './e2e',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: WEB_URL,
    trace: 'retain-on-failure',
    // A service worker would answer requests before page.route can fake Neon Auth.
    serviceWorkers: 'block',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], channel: 'chromium' } }],
  webServer: [
    {
      command: `"${python}" -m uvicorn app.main:app --host 127.0.0.1 --port 8099`,
      cwd: backendDir,
      url: `${API_URL}/ready`,
      timeout: 60_000,
      env: {
        ENVIRONMENT: 'test',
        // A throwaway SQLite file. Never the DATABASE_URL of the shell.
        DATABASE_URL: process.env.E2E_DATABASE_URL,
        DB_AUTO_CREATE: 'true',
        CORS_ORIGINS: WEB_URL,
        RATE_LIMIT_ENABLED: 'false',
        METRICS_ENABLED: 'false',
        AUTH_ENABLED: 'true',
        AUTH_PROFILES_ENABLED: 'true',
        PLANS_ENABLED: 'true',
        WORKOUTS_ENABLED: 'true',
        FEEDBACK_ENABLED: 'true',
        PROGRESS_ENABLED: 'true',
        AUTH_DEV_MODE: 'true',
        AUTH_DEV_SECRET: AUTH_SECRET,
        AUTH_ISSUER,
        AUTH_AUDIENCE,
      },
    },
    {
      command:
        'npx vite build --outDir node_modules/.e2e-dist && npx vite preview --outDir node_modules/.e2e-dist --host 127.0.0.1 --port 5199 --strictPort',
      url: WEB_URL,
      timeout: 90_000,
      env: {
        VITE_API_BASE_URL: `${API_URL}/api/v1`,
        VITE_NEON_AUTH_URL: `${WEB_URL}/e2e-auth`,
      },
    },
  ],
})
