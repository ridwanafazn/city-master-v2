# JYMZ handover — status, deploy, dan verifikasi

Dokumen ini adalah titik masuk untuk handover proyek JYMZ. Isinya merangkum
status produk, repo, deployment produksi, cara deploy ulang, verifikasi, dan
batasan yang masih berlaku.

Spesifikasi fitur dan kontrak yang benar-benar diterapkan ada di
[`implementation-spec.md`](implementation-spec.md). Dokumen milestone/fase
adalah catatan historis; jika berbeda, implementation spec dan kode `main`
yang berlaku.

- Terakhir diperbarui: **2026-12-27**
- Status: **M0–M5 dan M5.1–M5.4 selesai dan deployed**
- M6 (Collaboration) dan M7 (Release hardening): **ditutup dan dibatalkan**
- Dokumen status detail: [`project-status.md`](project-status.md)
- Bukti UI/UX v2: [`ui-ux-v2-phase-6.md`](ui-ux-v2-phase-6.md)

---

## 1. Ringkasan produk

JYMZ adalah aplikasi rekomendasi program latihan:

- Frontend: Vue 3 + Vite + Pinia + Vue Router.
- Backend: FastAPI + SQLAlchemy + rule engine + genetic algorithm.
- Database/auth: Neon Postgres + Neon Auth.
- Frontend hosting: Cloudflare Pages.
- Backend hosting: Railway Free.
- Public flow: form parameter → process console → weekly plan, tanpa login.
- App flow: auth → onboarding/profile → plan → workout → progress.

Tampilan memakai Flat 2.0 dengan dasar terang dan satu warna doff untuk tiap hari latihan, dengan sudut tajam, IBM Plex, dan ikon Material Symbols Sharp.
Aturan desain yang mengikat ada di [`../DESIGN.md`](../DESIGN.md).

---

## 2. Repo dan branch

| Komponen | Repo | Branch produksi |
|---|---|---|
| Frontend | `ridwanafazn/city-master-v2` | `main` |
| Backend | `ridwanafazn/fitness-rs-api` | `main` |

Checkout lokal yang dipakai saat handover:

```text
C:\Users\Ridwan\Git-v2\jymz\city-master-v2   # frontend
C:\Users\Ridwan\Git-v2\jymz\jymz-hardening   # backend
```

Folder lokal `.agents/` dan aset portofolio di frontend tidak di-commit.

---

## 3. Produksi

### Frontend

| Item | Nilai |
|---|---|
| URL | https://jymz.pages.dev |
| App | https://jymz.pages.dev/app |
| Cloudflare Pages project | `jymz` |
| Production branch | `main` |
| Build command | `npm run build` |
| Output | `dist` |
| Rollback | `009a4464` (commit `fc9f751`), tampilan M5.4 sebelum sudut tajam |

Rilis yang aktif beserta commit-nya:

```powershell
npx wrangler pages deployment list --project-name jymz
```

Environment variables di Cloudflare Pages (nama saja):

```text
VITE_API_BASE_URL=https://jymz-api-production.up.railway.app/api/v1
VITE_APP_NAME=JYMZ
VITE_NEON_AUTH_URL=<Neon Auth issuer>
```

Nilai rahasia tidak disimpan di repo.

### Backend

| Item | Nilai |
|---|---|
| URL | https://jymz-api-production.up.railway.app |
| Health | https://jymz-api-production.up.railway.app/health |
| Readiness | https://jymz-api-production.up.railway.app/ready |
| API docs | https://jymz-api-production.up.railway.app/docs |
| Railway project | `gregarious-rejoicing` (`0a2bcbce-6784-4835-9ee1-e493e2aa1b69`) |
| Railway service | `jymz-api` (`4494821b-6144-439f-af14-0be48f358250`) |
| Environment | `production` |
| Region | Southeast Asia |
| Deployment terakhir | `b6c12bf0` |
| Source commit | `7632f4a` |
| Rollback | `2c1461f9` |
| Healthcheck | `/ready`, timeout 300 s |
| Migrations head | `0010_outbox_lease` |

Railway Free memiliki `sleepApplication: true`. Service bisa tidur setelah idle;
frontend menangani ini lewat `ServerWakeBanner` dan status loading eksplisit.

---

## 4. Deploy ulang

### Frontend — Cloudflare Pages

Prasyarat: login Cloudflare yang punya akses ke project `jymz`.

1. Pastikan `main` sudah berisi commit yang akan dirilis:

   ```powershell
   git checkout main
   git pull --ff-only origin main
   npm ci
   npm run build
   ```

2. Deploy dari dashboard Cloudflare:

   ```text
   Workers & Pages → jymz → Deployments → Create deployment
   Branch: main
   ```

   Alternatif CLI jika Wrangler sudah terautentikasi:

   ```powershell
   npx wrangler pages deploy dist --project-name jymz --branch main
   ```

3. Rilis dilakukan manual dengan Wrangler. Commit merge ke `main` diakhiri
   `[CF-Pages-Skip]` supaya Cloudflare tidak membangun sendiri. Naikkan nama cache
   di `public/sw.js` jika ikon atau font berubah.

4. Verifikasi:

   ```powershell
   curl.exe -I https://jymz.pages.dev/
   ```

   Harus `200`, ada `x-content-type-options: nosniff`, dan HTML memuat preload
   font serta asset `/assets/index-*.js` terbaru.

### Backend — Railway

Prasyarat: Railway CLI login dan repo backend berada di `main` yang bersih.

```powershell
cd C:\Users\Ridwan\Git-v2\jymz\jymz-hardening
git status
git pull --ff-only origin main
railway up -d -y
```

Railway service **tidak punya Git source terhubung**. Karena itu:

- `railway redeploy --from-source` tidak bisa diandalkan untuk menarik commit
  GitHub terbaru.
- Gunakan `railway up` dari working tree backend yang sudah berada di `main`.
- `railway up` mengunggah source dan membangun image dari `Dockerfile`.

Cek deployment:

```powershell
railway deployment list `
  -p 0a2bcbce-6784-4835-9ee1-e493e2aa1b69 `
  -s 4494821b-6144-439f-af14-0be48f358250 `
  -e production --limit 3 --json
```

Jika ada migration baru:

```powershell
# jalankan dengan DATABASE_URL produksi dari secret manager, jangan ditulis di repo
alembic upgrade head
```

Migration terakhir yang diketahui: `0010_outbox_lease`. Deploy UI/UX v2 tidak
menambah migration baru.

---

## 5. Verifikasi produksi

### Frontend

| Cek | Hasil |
|---|---|
| `https://jymz.pages.dev/` | 200 |
| Judul halaman public | `Parameter latihan \| JYMZ` |
| Font preload | IBM Plex Sans dan IBM Plex Sans Condensed |
| Public config request auth/Neon | 0 |
| Sign-in | tampil normal |
| `/app` dan `/shared/test` SPA fallback | 200 |
| Console error pada smoke test | 0 |
| Overflow 390 px | tidak ada |

### Backend

| Cek | Hasil |
|---|---|
| `/health` | 200, `status: ok`, `version: 2.0.0` |
| `/ready` | 200, `database: ok`, dataset 222 |
| `/metrics` | metrik P2.3 `jymz_rate_limit_degraded_total` tersedia |
| `POST /api/v1/recommendation/` | 201, ~1,1 s warm |
| CORS | hanya `https://jymz.pages.dev` |
| Redis | `not_configured` (rate limit in-memory) |

Contoh payload recommendation minimal:

```json
{
  "gender": "male",
  "height_cm": 170,
  "weight_kg": 65,
  "injuries": [],
  "available_days": 3,
  "preferred_body_part": [],
  "preferred_equipment": []
}
```

---

## 6. Development lokal

### Frontend

```powershell
cd C:\Users\Ridwan\Git-v2\jymz\city-master-v2
Copy-Item .env.example .env.local
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

- Public: `http://127.0.0.1:5173/`
- App: `http://127.0.0.1:5173/app`
- Style guide: `http://127.0.0.1:5173/style-guide`

### Backend

```powershell
cd C:\Users\Ridwan\Git-v2\jymz\jymz-hardening
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8080
```

Flag yang dipakai untuk M1–M5 ada di README dan `.env.example`. Jangan
mengaktifkan flag M6/M7 tanpa permintaan eksplisit.

> Sejak 2026-12-27 `.env.local` memakai branch Neon `dev`, yang terpisah dari
> produksi (`main`) dan punya akun login sendiri. Di checkout lain, jalankan
> `neon env pull --branch dev --file .env.local` di repo backend dan samakan
> `VITE_NEON_AUTH_URL` di frontend sebelum mengubah data.

### Test E2E

```powershell
npx playwright install chromium
npm run test:e2e
```

Test menjalankan backend asli dari `../jymz-hardening` (atau `E2E_BACKEND_DIR`)
dengan SQLite sementara. Hanya Neon Auth yang ditiru.

---

## 7. Kualitas dan performa

Angka di bagian ini diukur pada 2026-11-24, sebelum tampilan M5.4, dan belum
diukur ulang. Tampilan M5.4 diuji dengan 11 tes E2E dan pemeriksaan kontras serta
lebar layar pada 360, 390, 820, dan 1440 px.

- Lighthouse mobile public config: **100 performance / 100 accessibility /
  100 best-practices / 100 SEO**.
- FCP/LCP 0,8 s; TBT 40 ms; CLS 0; total transfer 205 KiB.
- Initial JS 67,6 KB gzip; font total 109,5 KB.
- QA final: 51 screenshot pada 390/768/1440, 0 overflow, 0 target <44 px,
  0 input tanpa label, 0 console error.
- Screenshot dan report:
  [`ui-ux-v2-phase-6/`](ui-ux-v2-phase-6/).

Batasan:

- Lighthouse halaman terautentikasi belum dijalankan karena belum ada akun uji
  aman dan Neon branch terpisah.
- Lighthouse preset desktop gagal di environment headless (`NO_FCP`), bukan
  error aplikasi.
- Cold start Railway Free belum diukur ulang pada fase 6.

---

## 8. Keamanan dan kredensial

- Jangan commit `.env.local`, token Cloudflare, token Railway, atau connection
  string Neon.
- Environment frontend diatur di Cloudflare Pages; environment backend diatur di
  Railway Variables.
- Railway CLI dan Cloudflare CLI menyimpan sesi login di mesin lokal. Jika
  transkrip terminal atau file konfigurasi pernah dibagikan, revoke/rotate token
  lalu login ulang.
- CORS produksi sengaja exact-origin ke `https://jymz.pages.dev`; jangan memakai
  wildcard.
- Auth memakai Neon Auth. Public recommendation tetap anonymous dan tidak
  memanggil Neon Auth.

---

## 9. Checklist handover

- [x] Frontend `main` memuat kode produksi
- [x] Backend `main` = `7632f4a`
- [x] Frontend deployed ke Cloudflare Pages
- [x] Backend deployed ke Railway
- [x] `/health` dan `/ready` produksi 200
- [x] Public config, sign-in, recommendation, CORS diverifikasi
- [x] Dokumen status, phase 6, dan plan diperbarui
- [x] Lighthouse mobile 100/100/100/100
- [ ] Lighthouse terautentikasi (blocked)

Catatan: commit dokumen setelah handover ini bisa membuat `main` lebih baru
dari deployment produksi. Selama tidak ada perubahan `src/`, bundle aplikasi
tetap sama; redeploy hanya perlu jika menginginkan commit produksi sama persis.

---

## 10. Dokumen terkait

- [`implementation-spec.md`](implementation-spec.md) — spesifikasi fitur,
  kontrak API, state, UI, dan batasan yang diterapkan.
- [`project-status.md`](project-status.md) — status dan event log.
- [`ui-ux-v2-plan.md`](ui-ux-v2-plan.md) — rencana dan acceptance criteria.
- [`ui-ux-v2-phase-6.md`](ui-ux-v2-phase-6.md) — performance, QA, deployment.
- [`ui-ux-v2-phase-5.md`](ui-ux-v2-phase-5.md) — public flow dan motion.
- [`ui-ux-v2-phase-4.md`](ui-ux-v2-phase-4.md) — progress/profile/onboarding.
- [`ui-ux-v2-phase-3.md`](ui-ux-v2-phase-3.md) — plans/workout.
- [`ui-ux-v2-phase-2.md`](ui-ux-v2-phase-2.md) — shell/Today/auth.
- [`m0-foundation.md`](m0-foundation.md) — arsitektur dan milestone.
- [`../DESIGN.md`](../DESIGN.md) — aturan desain.
