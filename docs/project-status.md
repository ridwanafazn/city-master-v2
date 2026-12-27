# JYMZ project status

Last updated: **2026-12-27**  
Branch: `main`  
Scope decision: **M5.1 → M5.2 → M5.3 → M5.4; M6 is closed and M7 is dropped**.

## 1. Status summary

| Area | Status |
|---|---|
| Product milestones M0–M5 | ✅ Complete |
| M5.1 — Stabilization | ✅ Merged & deployed; two follow-ups open |
| M5.2 — Account completeness & training safety | ✅ Merged & deployed; permanent deletion still off |
| M5.3 — Convenience | ✅ Merged & deployed |
| M5.4 — UI/UX refresh | ✅ Merged & deployed |
| M6 — Collaboration | ✅ Closed; trainer input is already in the product |
| M7 — Release hardening | ❌ Dropped |
| Frontend production | ✅ Cloudflare Pages |
| Backend production | ✅ Railway |
| Database / auth | ✅ Neon Postgres + Neon Auth |
| Public recommendation flow | ✅ Preserved |
| Portfolio project page | ✅ Updated in Neon |
| Banner/screenshot assets | ✅ Generated and published |
| UI/UX v2 | ✅ Complete & deployed (phase 6) |
| Implementation spec | ✅ [`implementation-spec.md`](implementation-spec.md) |
| Handover | ✅ Documented in [`handover.md`](handover.md) |

The dataset and the feature design come from a personal trainer at a gym in
Cibiru, Bandung, so M6 needs no further work. The collaboration endpoints in the
backend stay disabled. M7 was dropped on 2026-12-27. All
milestones are deployed; open items are in [section 7](#7-next-workstream).

## 2. Completed milestones

| Milestone | Commit | Notes |
|---|---|---|
| M0 Foundation | `e8d1e60` | App shell, API client, health/readiness |
| M1 Auth & account | `4cd184f` | Neon Auth, protected `/app`, account page |
| M2 Onboarding & profile | `cc36e28` | Profile, equipment, injuries, consent, export |
| M3 Plan lifecycle | `1611d28` | Save/list/detail/lock/swap/share/PDF/ICS |
| M4 Workout execution | `e146af8` | Live logger, substitution, completion, offline sync |
| M5 Progress, feedback & safety | `49024f6` | Progress deck, PR, insights, feedback, safety reports |

## 3. Live services

| Service | URL |
|---|---|
| Frontend | https://jymz.pages.dev |
| App | https://jymz.pages.dev/app |
| Backend | https://jymz-api-production.up.railway.app |
| API base | https://jymz-api-production.up.railway.app/api/v1 |
| Health | https://jymz-api-production.up.railway.app/health |
| Readiness | https://jymz-api-production.up.railway.app/ready |
| API docs | https://jymz-api-production.up.railway.app/docs |
| Asset downloads | https://jymz-assets.pages.dev |
| Portfolio page | https://ridwanafazn.my.id/projects/jymz |

Deployment targets:

- Frontend: Cloudflare Pages project `jymz`.
- Backend: Railway project `gregarious-rejoicing`, service `jymz-api`,
  region Southeast Asia.
- Asset pack: Cloudflare Pages project `jymz-assets`.
- Frontend API env: Railway API base.
- CORS: exact origin `https://jymz.pages.dev`.

## 4. Event log

### 2026-12-27

- Deployed M5.4 in two releases. The first is Cloudflare `009a4464` (commit
  `fc9f751`, PR `#4`). The second has square corners, sharp icons, an icon-only
  bottom menu and English gym terms. Roll back to `009a4464` or `8e6b8c5b`.
- Fixed low visibility: white buttons and fields had almost no edge against the page.
- Added milestones M5.1–M5.3 after an audit of both repositories.
- Found that saving a plan also failed for users with BMI ≥ 25, not only for
  `knee` injuries. Fixed in backend PR `ridwanafazn/fitness-rs-api#9`, together
  with the CI that had been red on `main`.
- Started M5.1 on `feat/m5-1-stabilization` branches in both repositories.
  Merged through backend PRs `#9` and `#10` and frontend PR `#1`.
- Deployed M5.1: Railway deployment `3641b3bd` (commit `aa60f2a`) and Cloudflare
  Pages deployment `787192c6` (commit `0c72d6d`). Roll back to `110567c8` and
  `82be0184`. The public flow, sign-in guard and `/metrics` were checked live.
- Built M5.2 on `feat/m5-2-account-safety` branches in both repositories.
  Merged through backend PR `#12` and frontend PR `#2`.
- Deployed M5.2: Railway deployment `2c1461f9` (commit `df862fe`) and Cloudflare
  Pages (commit `1aca59c`). Roll back to `3641b3bd` and `787192c6`. Public flow,
  sign-in guard and the reset page passed a browser check in production.
- Granted the owner's account the `platform_admin` role.
- The first E2E run found that between about 1024 and 1400 px the "Catat set"
  button was covered by the session notes panel. Fixed in `WorkoutDetailView.vue`.

### 2026-11-24

- Completed UI/UX v2 phases 2–6; commit `4ce0e58` on `feat/ui-v2` and `main`.
- Deployed frontend to Cloudflare Pages production `jymz`:
  deployment `1307cc5a-4354-4683-abb7-f8e0cfaac37b`, commit `4ce0e58`.
- Final docs deployment `82be0184-8d0d-44de-966f-5218e9349430`, commit
  `818ff98`; app code identik dengan `4ce0e58`.
- Deployed backend to Railway service `jymz-api` from local `main`
  `971a6d9`: deployment `110567c8-5211-4ce8-9287-95f3f00fb404`.
- Verified production: `/health` 200, `/ready` database `ok`, P2.3 metric
  `jymz_rate_limit_degraded_total` present in `/metrics`, public
  recommendation `201` (~1.1 s warm), CORS `https://jymz.pages.dev`.
- Verified frontend production: static font preloads, title
  `Parameter latihan | JYMZ`, sign-in render, 0 auth/Neon requests on public
  config.
- Added [`handover.md`](handover.md) with production state, deploy runbook,
  verification, limitations, and handover checklist.
- Added [`implementation-spec.md`](implementation-spec.md) consolidating the
  implemented functional, API, state, UI, performance, and non-functional
  specifications; historical phase docs now point to it.

### 2026-11-23

- Completed M5 frontend work.
- Merged `feat/app-v2` to `main` and deployed frontend to
  `https://jymz.pages.dev`.
- Deployed backend to Railway at
  `https://jymz-api-production.up.railway.app`; database readiness `ok`.
- Applied Alembic migrations; current revision `0010_outbox_lease`.
- Verified production auth, plans, workouts, progress, feedback, and public
  recommendation flow.
- Generated HTML-rendered banner assets and screenshot pack.
- Published asset download page at `https://jymz-assets.pages.dev`.
- Copied banner assets to `portofx/public/jymz/`.
- Updated the JYMZ portfolio project row in the `portofx-v2` Neon project:
  description, long description, role, stack, highlights, links, gallery
  order/captions, and SEO.
- Decided UI/UX v2 direction:
  - Style A: Signal Editorial.
  - Scope: all pages, including public flow.
  - No dark mode.
  - Keep cold-start UX for Railway Free.
  - Use Lucide icons.
- Deferred M6 and M7 indefinitely.
- Created `feat/ui-v2` from `feat/app-v2` @ `992e241`.
- Completed UI/UX v2 phase 0: baseline Lighthouse, bundle, waterfall, cold
  start, and responsive screenshots in
  [`ui-ux-v2-baseline.md`](ui-ux-v2-baseline.md). Commit `69ee8d2`.
- Completed UI/UX v2 phase 1: `tokens.css`, self-hosted Latin fonts, 21 UI-v2
  primitives, `/style-guide`, `_headers`, and `robots.txt`. The style guide was
  rebuilt as a JYMZ field manual with a live training-log specimen; binding
  design rules live in [`DESIGN.md`](../DESIGN.md). Commit `7e6c0de`.
  See [`ui-ux-v2-phase-1.md`](ui-ux-v2-phase-1.md).
- Implemented UI/UX v2 phase 2: lazy auth bridge (public flow no Neon Auth),
  new AppShell with desktop sidebar/mobile bottom navigation, Today dashboard
  with next/active session, weekly ledger and local cache, redesigned auth
  pages, wired `ServerWakeBanner`, and hidden `/app/debug`. Pending review and
  commit. See [`ui-ux-v2-phase-2.md`](ui-ux-v2-phase-2.md).
- Implemented UI/UX v2 phase 3: Plan library/detail/create, Workout history,
  focus-mode workout logger, set steppers, RPE chips, rest timer, offline sync
  strip, completion sheet, substitute sheet, and UI-v2 feedback/safety forms.
  Mock-verified set/start/complete/create payloads and routes. Pending review
  and commit. See [`ui-ux-v2-phase-3.md`](ui-ux-v2-phase-3.md).
- Implemented UI/UX v2 phase 4: Progress deck with custom SVG volume chart,
  body-part balance, personal records, weekly review, profile sections,
  account console, 5-step onboarding, and UI-v2 profile/consent components.
  Mock-verified range change, profile save, account deletion dialog, and
  onboarding submit. Pending review and commit. See
  [`ui-ux-v2-phase-4.md`](ui-ux-v2-phase-4.md).
- Implemented UI/UX v2 phase 5: public config/process/dashboard and shared-plan
  pages, plus route and day-panel motion. Public flow verified without auth or
  Neon requests, with mocked recommendation/share responses, validation,
  auto-redirect, and reduced-motion checks. Pending review and commit. See
  [`ui-ux-v2-phase-5.md`](ui-ux-v2-phase-5.md).
- Implemented UI/UX v2 phase 6: static font preload, dev-only Vue devtools,
  intent-based route prefetch, 768 px workout layout fix, removal of technical
  plan metadata, Indonesian route titles/copy, Lighthouse mobile
  100/100/100/100, and a 51-screenshot QA matrix at 390/768/1440. Pending
  review, commit, and deploy. See
  [`ui-ux-v2-phase-6.md`](ui-ux-v2-phase-6.md).

## 5. Known limitations

1. Railway Free sleeps after idle. First request may be slow; this is accepted
   for now and must be handled in the UI as a wake/loading state.
2. Injury limits per movement are a conservative heuristic and have not been
   reviewed by a trainer. Plans saved before M5.2 keep their exercises until the
   user swaps them or creates a new plan.
3. Progress aggregates rebuild on read, one request at a time per user.
4. M5 test data is small (two completed sessions), so charts and pagination are
   lightly exercised.
5. An account deletion request cannot be cancelled from the app.
6. No user-facing feedback history.
7. The banner source and final assets are currently documentation files, not
   part of the app bundle.

## 6. Closed and dropped work

### M6 — Collaboration

Trainer profile and clients, invitations and scopes, comments and reviews,
notifications/calendar, organizations.

**Status:** closed. A personal trainer in Cibiru, Bandung provided the dataset and
feature design. No collaboration UI is planned.

### M7 — Release hardening

Staging environment, E2E suite, performance gates, rollback plan, operational
runbook.

**Status:** dropped on 2026-12-27.

## 7. Next workstream

UI/UX v2 is complete and deployed. The current milestone is M5.4.

### M5.1 — Stabilization (deployed)

Goal: what already exists works reliably and stays that way.

- [x] Plans with cardio days can be saved; backend CI repaired (PR `#9`).
- [x] `/metrics` needs `METRICS_TOKEN` in production, otherwise `404`.
- [x] Parallel progress requests no longer conflict; tested on real Postgres.
- [x] Local development uses the Neon branch `dev`, separate from production.
- [x] Frontend CI and E2E: sign-up → plan → workout → progress, sign-in guard,
      and the public flow, against the real backend.
- [x] "Catat set" is clickable at every tested width from 390 to 1600 px.
- [x] Vulnerable frontend packages updated; stale backend docs corrected.
- [x] M5.1 branches merged with green CI on GitHub.
- [x] Backend and frontend deployed.
- [ ] Save a cardio plan and log a set in production with a real account.
- [x] Old Render service switched off, as reported by the owner on 2026-12-27.
- [ ] Review the four open Dependabot PRs after the CI fix is on `main`.

### M5.2 — Account completeness & training safety (deployed)

- [x] Password reset at `/auth/reset-password`, linked from the sign-in page.
- [x] Accounts are really deleted after the 30-day grace period, including the
      Neon Auth login. Off until `ACCOUNT_PURGE_ENABLED=true`.
- [x] Injury limits per movement, for example no running or jumping with a
      `knee` injury.
- [x] Admin page for safety reports at `/app/admin/safety`.
- [x] Merged and deployed.
- [ ] Set `ACCOUNT_PURGE_ENABLED=true`. The dry run on 2026-12-27 found one
      account that would be deleted at once; the owner has to approve that.
- [ ] Reset a real password once in production to confirm the email arrives.
- [x] First admin granted with `scripts/grant_admin.py <user-id>`.
- [ ] Have the trainer review `app/domain/movement_limits.py`. It was written
      after the trainer's input.

### M5.3 — Convenience (deployed)

Released 2026-12-27. Railway `b6c12bf0`, rollback `2c1461f9`. Cloudflare
`8e6b8c5b`, rollback `fdc9c876`.

- [x] Installable app. `public/sw.js` opens the app offline and never caches API
      responses or page addresses.
- [x] A program made without an account can be saved after signing up. It is not
      offered when the profile has an injury the program did not consider.
- [x] Feedback history at `/app/feedback`.

### M5.4 — UI/UX refresh

- [x] New look: light Flat 2.0, one strong matte colour per training day, IBM Plex,
      top navigation on desktop. No text below 14 px.
- [x] New launcher icons. The app installs on Android from Chrome; not yet tried on
      a physical phone.
- [x] Every corner is square. Icons are Material Symbols Sharp.
- [x] The bottom menu shows icons only. Names stay for screen readers.
- [x] Plain Indonesian copy without engine jargon. Gym terms stay in English.
- [x] No fake optimisation log, stat strips, offset shadows or gradients.
- [x] Main screens checked at 360, 390, 820, 1024 and 1440 px, also with the picture
      server blocked. The reset and admin pages are covered by E2E only.
- [ ] The shared-plan API still returns injury warnings; the page hides them.
- [x] Merged and deployed.
- [ ] Backend PDF and calendar exports have fully English labels.
- [ ] The app can open blank offline if the connection drops during the very first load.

Spesifikasi implementasi terkini: [`implementation-spec.md`](implementation-spec.md).  
Handover dan deploy runbook: [`handover.md`](handover.md).

> Dokumen milestone M0–M5 dan fase UI/UX v2 adalah catatan historis. Jika ada
> perbedaan dengan implementasi final, lihat `implementation-spec.md` dan kode
> `main`.

- Baseline: [`ui-ux-v2-baseline.md`](ui-ux-v2-baseline.md)
- Phase 1: [`ui-ux-v2-phase-1.md`](ui-ux-v2-phase-1.md)
- Phase 2: [`ui-ux-v2-phase-2.md`](ui-ux-v2-phase-2.md)
- Phase 3: [`ui-ux-v2-phase-3.md`](ui-ux-v2-phase-3.md)
- Phase 4: [`ui-ux-v2-phase-4.md`](ui-ux-v2-phase-4.md)
- Phase 5: [`ui-ux-v2-phase-5.md`](ui-ux-v2-phase-5.md)
- Phase 6: [`ui-ux-v2-phase-6.md`](ui-ux-v2-phase-6.md)
- Plan: [`ui-ux-v2-plan.md`](ui-ux-v2-plan.md)
