# AGENTS.md — Nyumba Sure

This file is the single source of truth for the project's current state, decisions, and work plan. **Update it after completing every task** (tick the checklist item and add an entry to the Change Log).

---

## 1. Project Overview

**Nyumba Sure** is a Kenyan rental-listing progressive web app (PWA).
It connects **tenants** (guests, no account required) with **landlords** (verified accounts) under **admin** oversight.

**Main goal:** Let tenants find approved rental listings (list + AI-assisted search + map search), book site visits, and contact landlords, while admins verify landlords and approve properties before they go live.

**Business rules / owner decisions**
- Brand name is **Nyumba Sure** everywhere. The legacy name `RentalPWA` / `rentalpwa` must not appear in user-facing or project branding.
- Tenants do **not** create accounts. To complete a booking they must fill a booking form with:
  - their contact details and a preferred contact method (**email**, **phone call**, or **WhatsApp**),
  - a site-visit day chosen from a calendar that **disables/marks past dates as invalid** and does not allow selecting them,
  - a required **terms & conditions checkbox**; the form must not be submittable unless all requirements are met.
- **No monetization** now or in the future — no payments, commissions, subscriptions, or paywalls.
- Extra features (AI search, geo utilities, map APIs) are implemented/verified **after** branding, tenant booking requirements, PWA are done.
- After every task: update this file (`AGENTS.md`).
- Do not break existing functionality. Verify with TypeScript check and production build before committing.
- Commit everything to git when done. **Never commit `.env`, `.env.local`, or any secret.**

---

## 2. Tech Stack

- Next.js 14.2.5 (App Router), React 18, TypeScript 5
- Tailwind CSS, Framer Motion, lucide-react, react-hot-toast, next-themes
- react-hook-form + zod, Zustand
- PostgreSQL + Prisma 5 (`prisma/schema.prisma`, migrations in `prisma/migrations/`)
- NextAuth v4 (Credentials + JWT sessions, `@auth/prisma-adapter`), bcryptjs
- Brevo transactional email API (OTP verification/reset + approval emails)
- Cloudinary image upload (`/api/upload`)
- Mapbox map search / geocoding
- next-pwa (service worker + manifest)

---

## 3. Current State (audit before changes — 2026-12-15)

### Already implemented
- **Auth & accounts:** landlord registration with OTP email verification (Brevo), login (NextAuth credentials), forgot/reset password via OTP, resend OTP, logout, role-based middleware for `/admin`, `/landlord`, `/onboarding`, route protection + rate limiting on auth endpoints.
- **Roles:** `tenant`, `landlord`, `admin`, `super_admin`; landlord verification states `pending | verified | rejected`.
- **Tenants (guests):** browse approved properties (`/tenant`), filters (city/estate, search, bedrooms, price), pagination, property details (`/tenant/property/[id]`), booking modal & message modal, map search page (`/tenant/map`).
- **Landlords:** dashboard with streamed stats + recent bookings, properties CRUD (create/edit with Cloudinary image upload & map location picker), submit for admin approval, bookings accept/reject, messages inbox/thread, analytics, support tickets, settings (theme/profile).
- **Admins:** dashboard stats, pending properties approve/reject (approval email sent), pending landlords verify/reject, support tickets, all users management (role change, suspend, reset password), admin management, audit logs, communication logs, analytics.
- **Public:** landing page (`/`), auth pages (`/login`, `/register`, `/forgot-password`, `/verify-email`).
- **Backend/API:** REST route handlers for auth, landlords, properties, bookings, messages, tickets, admin, upload, maps radius/bounds search; Prisma services/queries/actions; security headers; caching headers; Suspense streaming/skeletons; error/loading/empty states; toasts.
- **Geo utilities:** `src/features/maps/services/geo.service.ts` (haversine `distanceKm`, `boundingBoxForRadius`); radius search filters exact distance in app code after indexed bounding-box query (cap 500).
- **Map APIs:** `/api/maps/radius-search`, `/api/maps/bounds-search`.
- **AI search (partial):** `src/features/ai-search` contains a rule-based NLP parser (bedrooms, price limits, "near X" location, amenity keywords), intent→filter converter, and `AISearchBar` component. **Not wired:** imported on the tenant page but neither `AISearchBar` nor `handleAISearch` is rendered/used. The parser also imports server-only Prisma code through `map.service.ts` from a client component, so it cannot be rendered as-is.
- **PWA (partial):** `next.config.js` uses `next-pwa`; `public/manifest.json` and generated `public/sw.js` exist. **But:** `public/icons/` and `public/screenshots/` are empty while the manifest references missing image files. Manifest/config still use the legacy `Rental PWA` name.

### Known gaps / issues
- Branding mismatch: `RentalPWA`, `rentalpwa.com`, `rental-pwa` in `package.json`, `package-lock.json`, `public/manifest.json`, `src/config/site.ts`, `src/config/pwa.ts`, `Footer.tsx`, `cloudinary.ts`, `prisma/seed.ts`, and UI uses inconsistent `NyumbaSure` vs `Nyumba Sure`.
- Booking form: no preferred contact method, no terms checkbox, uses native `<input type="date">` with `min` only (no calendar marking past dates invalid). API accepts past dates and has no terms/contact validation.
- PWA icons/screenshots missing.
- AI search not rendered/wired and not client-safe.
- Landlord "Settings" nav points to `/landlord/settings`, but the page only exists at `/settings` (`src/app/(landlord)/settings/page.tsx`) and is unprotected by middleware.
- `.env` (local Postgres credentials) is present and not listed in `.gitignore` — must be excluded from git.
- README is empty; no automated tests.
- No monetization code exists (must stay that way).

---

## 4. Planned Changes (Task Checklist)

> Work strictly in this order. Tick the item and update the Change Log after each completed task.

- [x] **T1 — Create AGENTS.md** with current state, implemented features, pending work, and planned changes.
- [x] **T2 — Branding consistency:** make all project branding "Nyumba Sure" (site config, PWA config/manifest, footer, package metadata, seed emails/logs, cloudinary folder, UI headings). Keep existing env/cloudinary preset values untouched to avoid breaking external services.
- [x] **T3 — Tenant booking requirements:**
  - Prisma: add `Booking.contactMethod` enum (`email | phone | whatsapp`) and `Booking.termsAccepted` boolean; add migration; regenerate Prisma client. *(Done — migration `20261215090000_add_booking_contact_terms` applied locally and Prisma client regenerated.)*
  - Booking form: required full name & phone, conditional email (required when contact method = email), preferred contact method selector (Email / Phone call / WhatsApp), custom calendar date picker that disables and marks past dates invalid (cannot be selected), terms & conditions checkbox (required, with link/text), submit blocked until valid. *(Done — custom `BookingCalendar` + `/terms` page; submit disabled until form is valid and terms checked.)*
  - Validation: zod schema enforces future/today date, valid contact method, terms accepted, conditional email; API re-validates and stores fields. *(Done — API also verifies property is approved and belongs to the stated landlord.)*
  - Landlord booking views show preferred contact method (WhatsApp link when chosen) and contact details. *(Done — `BookingCard`, `BookingTable`, `/api/bookings/landlords`.)*
  - Side fixes to make typecheck green: removed invalid `ignoreDeprecations: "6.0"` and added `target: "es2017"` in `tsconfig.json`; added missing `latitude`/`longitude` in `MapSearchLayout.pinToCardShape`; rewrote unused `VirtualizedTable` without the removed `react-window` v1 `FixedSizeList` API.
- [x] **T4 — No monetization:** confirm no payment/monetization code/flows; document in AGENTS.md. *(Done — audit found zero payment/billing/commission/subscription/paywall code or dependencies; `/terms` explicitly states the platform is free and no payment is required. Decision recorded: never monetize.)*
- [x] **T5 — PWA fixes:** generate valid icons (72/96/128/192/512) and screenshots in manifest under the Nyumba Sure brand; update manifest/PWA config; verify build produces working service worker & manifest. *(Done — generated `public/icons/icon-{72,96,128,192,512}.png` and `public/screenshots/{desktop,mobile}.png`; manifest now includes id/scope/lang/categories and Nyumba Sure branding; root metadata adds icons; `npm run build` succeeded and regenerated `public/sw.js` with next-pwa auto-register.)*
- [x] **T6 — Extra features (only after T1–T5):**
  - Wire AI search into tenant page; move location resolution server-side (API route) so client bundle has no Prisma; support amenity and estate/city fallback filtering in properties query/API. *(Done — `nlp-parser.service.ts` is now pure/client-safe; new server `src/server/services/ai-search.service.ts` + `POST /api/ai-search/parse`; `AISearchBar` calls the API and is rendered on `/tenant`; `useProperties`/`fetchProperties` serialize `amenities[]` and `setFilters` replaces filter fields; `/api/properties` parses `amenities`; `getApprovedProperties` supports `amenities hasEvery` and city-or-estate matching; `intentToPropertyFilters` maps amenities to `amenities` and falls back to city/estate.)*
  - Verify geo utilities and map APIs work and build cleanly. *(Done — existing haversine/bounding-box utilities retained; `/api/maps/radius-search` and `/api/maps/bounds-search` hardened to reject missing/non-finite/out-of-range coordinates, invalid radius, and invalid bounds ordering.)*
- [x] **T7 — Verification:** TypeScript check, lint/build clean; fix any regressions. *(Done — `npx tsc --noEmit` clean; `npm run lint` clean except one pre-existing `react-hooks/exhaustive-deps` warning in `src/app/(landlord)/landlord/properties/[id]/page.tsx`; `npm run build` passes with 52 routes and middleware compiled. Fixed: `.eslintrc.json` invalid `next/typescript` extend → `next/core-web-vitals`; moved `/settings` page to `/landlord/settings` to match nav; moved root `middleware.ts` to `src/middleware.ts` because Next ignored it with `src/app` (verified unauthenticated `/admin`, `/landlord`, `/landlord/settings`, `/onboarding` now 307 → `/login`). Smoke-tested production server: `/`, `/tenant`, `/terms`, `/manifest.json`, `/sw.js`, icons 200; `/api/ai-search/parse` returns parsed intent and 400 on empty; `/api/properties` responds; `/api/maps/radius-search` & `/api/maps/bounds-search` return 400 when params missing; `/api/bookings` rejects missing terms, past dates, and missing email for email contact method.)*
- [x] **T8 — Git:** install/use git if needed, add `.env` to `.gitignore`, initialize repo, commit all project work (no secrets). *(Done — installed Git 2.56.1 via winget; added `.env` to `.gitignore` alongside `.env.local`; `git init -b main`; committed 258 files on `main` as `f4650f9` with only `.env.example` (template) tracked — verified `.env` and `.env.local` are ignored and not staged.)*
- [x] **T9 — Landlord-side bug fixes (2026-12-16):**
  - **Login → dashboard blank until refresh (all roles):** replaced client `router.push()` after credentials sign-in with a hard navigation (`window.location.assign(target)`) in `LoginForm` (and `useAuth.redirectByRole`) so the freshly-set session cookie is used by middleware/server components on first load.
  - **Property form location/area rework:** removed the required `Area (m²)` input (new listings store `area: 0`; area hidden on cards/details/landlord view when 0); removed the estate dropdown and manual location defaults. Picking/dragging/clicking the map pin reverse-geocodes and auto-fills Street address, Estate/Neighbourhood, City/Town, County/State and Postal code (`reverseGeocode` in `geocode.service.ts`, using Mapbox `address,poi,neighborhood,locality,place,region`). Editing those fields manually forward-geocodes and places an approximate pin with a clear “Pin is not precise” warning; map search results are also flagged approximate. Map picker is now controlled so external coordinate updates fly to the pin and move the marker. Schema/API allow optional `area`/`zipCode` and default new values safely. Location display text deduplicated.
  - **Property photo upload failure:** root cause was `CLOUDINARY_CLOUD_NAME` in local `.env.local` (`Nyumbasure`) not matching the API key/secret cloud (`di71v7h85`, which `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` already used); fix `.env.local` locally (not committed) and verified a real Cloudinary upload+cleanup succeeds. `cloudinary.ts` falls back to `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` if server var missing; upload client now surfaces server error messages; HEIC/HEIF accepted. **Deployment note:** set `CLOUDINARY_CLOUD_NAME=di71v7h85` in the hosting environment too. `npx tsc --noEmit` and `npm run build` pass.
- [x] **T10 — Bookings page + AI/free-text search fixes (2026-12-16):**
  - **Landlord bookings page empty:** `fetchLandlordBookings` (and the landlord analytics page) requested `/api/bookings/landlord` (singular), which resolved to the `[id]` route and returned 404/"Booking not found", so the page silently showed "No bookings yet" while the server-rendered dashboard listed them. Both now call `/api/bookings/landlords`; the bookings page also renders `ErrorState` with retry instead of masking request errors as an empty list.
  - **Random/free-text search ignored:** the rule-based AI parser only extracted bedrooms/prices/amenities/`near X`; any other text like "thika road view" produced an empty intent, which fell back to showing all properties. It now strips recognized tokens and turns remaining meaningful words into `searchTerm`; `/api/ai-search/parse` tries exact city/estate lookup (radius search) or returns the term; `intentToPropertyFilters` passes it as `search`; `getApprovedProperties` now matches every search token across title/description/address/estate/city, and city filters also check address. `describeIntent` displays the matching term. Smoke-tested: "thika road view" → `searchTerm: "thika road view"` and filtered results (now 0 instead of ignoring the query).
- [x] **T11 — Admin audit logs + landlord property 404 fixes (2026-12-18):**
  - **Audit Logs page empty:** most admin API routes wrote only to `AdminAction` (the per-admin activity timeline), while the Audit Logs page reads the separate `AuditLog` table; property approve/reject and landlord verify/reject didn't log audit at all. Added `logAdminAction()` (writes both `AdminAction` + `AuditLog` atomically with IP/user-agent) and wired it into property approve/reject, landlord verify/reject, admin user create/update/delete, suspend/reactivate, password reset, role change, and ticket updates. Added admin/super_admin `LOGIN` audit entries via NextAuth `events.signIn`. Extended `AuditAction` enum with `USER_UPDATED`, `USER_DELETED`, `LANDLORD_VERIFIED`, `LANDLORD_REJECTED` (migration `20261218120000_add_audit_action_values` applied and Prisma client regenerated) and added them to the Audit Logs filter. Smoke-tested: super-admin login writes a LOGIN audit row; creating then deleting a throwaway admin produced retrievable `ADMIN_CREATED` and `USER_DELETED` rows; test data cleaned up and original password hash restored.
  - **Landlord property card 404:** `PropertyCard` linked landlord cards to `/landlord/property/[id]` (singular) while the route is `/landlord/properties/[id]` (plural). Fixed the href construction for the landlord prefix; tenant links remain `/tenant/property/[id]`. `npx tsc --noEmit`, `npm run lint`, and `npm run build` pass.

---

## 5. Architecture / Key Files

```
src/
  app/
    page.tsx                     landing page
    layout.tsx                   root metadata/layout (Nyumba Sure)
    (auth)/                      login, register, forgot-password, verify-email
    (tenant)/tenant/             browse, property/[id], map
    (landlord)/landlord/         dashboard, properties, bookings, messages, analytics, support
    (tenant|landlord|admin)/layout.tsx
    api/                         REST route handlers (auth, properties, bookings, messages, tickets, admin, maps, upload)
  features/
    auth/ properties/ bookings/ messaging/ maps/ ai-search/ admin/ dashboard/ tickets/
  components/ ui/ shared/ layout/
  config/    site.ts, navigation.ts, pwa.ts
  lib/       auth.ts, prisma.ts, otp.ts, constants.ts, cloudinary.ts, api-response.ts, permissions.ts, cache.ts
  server/    actions/ services/ db/queries/
  types/     api.types.ts, next-auth.d.ts, index.ts
  middleware/ auth.middleware.ts, admin.middleware.ts, landlord.middleware.ts
middleware.ts                    root Next.js middleware (route guards + rate limit)
prisma/    schema.prisma, seed.ts, migrations/
public/    manifest.json, sw.js, icons/, screenshots/
```

### Data model (Prisma)
- `User` (role, verificationStatus, emailVerified, isActive, optional `LandlordProfile`)
- `Property` (details, images[], amenities[], status pending/approved/rejected, lat/lng, review fields)
- `Booking` (property, landlord, tenantName/Phone/Email, contactMethod email|phone|whatsapp, termsAccepted, visitDate, visitTime, message, status)
- `Message`, `OtpToken`, `SupportTicket`, `TicketReply`, `CommunicationLog`, `AdminAction`, `AuditLog`

### Branding / config occurrences
- `src/config/site.ts` — name, supportEmail
- `src/config/pwa.ts` — name, shortName
- `public/manifest.json` — name, short_name, icons, screenshots
- `src/components/layout/Footer.tsx`, `src/app/page.tsx`, auth pages (`NyumbaSure` vs `Nyumba Sure`)
- `package.json` / `package-lock.json` — package name
- `prisma/seed.ts` — seeded admin/landlord email domains
- `src/lib/cloudinary.ts` — upload folder

---

## 6. Commands

```bash
npm install                 # install deps (postinstall: prisma generate)
npm run dev                 # dev server
npm run build               # production build (also verifies next-pwa/sw generation)
npm run lint                # eslint
npx tsc --noEmit            # type check
npx prisma generate         # regenerate Prisma client after schema change
npx prisma migrate dev      # create/apply migration (DB required)
npx prisma migrate deploy   # apply committed migrations
npm run seed                # seed super admin / admin / landlord / sample property
```

Environment: database is PostgreSQL (`DATABASE_URL`). Local `.env` currently holds a local Postgres connection string; `.env.local` holds app keys (NextAuth, Cloudinary, Brevo, Mapbox). **Do not leak or commit these.**

---

## 7. Change Log

| Date | Task | Summary |
|------|------|---------|
| 2026-12-18 | T11 | Fixed Admin Audit Logs page: unified admin audit writes via `logAdminAction` (AdminAction + AuditLog) across property approve/reject, landlord verify/reject, admin/user create/update/delete/suspend/password reset/role change, and ticket updates; added admin login audit events; extended AuditAction enum via migration `20261218120000_add_audit_action_values` and updated filter options. Fixed landlord property card 404 by linking to `/landlord/properties/[id]` instead of `/landlord/property/[id]`. Verified with `npx tsc --noEmit`, `npm run lint`, `npm run build`, and authenticated API smoke tests (LOGIN, ADMIN_CREATED, USER_DELETED rows confirmed, test data cleaned). Committed as `a7836ef` and pushed to `origin/main`. |
| 2026-12-16 | T10 | Fixed landlord bookings page (wrong `/api/bookings/landlord` URL → `/api/bookings/landlords` in bookings service and analytics; bookings page now surfaces errors with retry). Fixed AI search ignoring free-text queries: parser now extracts leftover meaningful words as `searchTerm`, server resolves exact city/estate or returns the term, filters pass `search`, and property query token-matches title/description/address/estate/city (city filter also checks address). Verified with `npx tsc --noEmit`, `npm run lint`, `npm run build`, and production smoke tests (`thika road view` now filters to 0 matching results instead of showing all). Committed as `9ba0711` and pushed to `origin/main`. |
| 2026-12-16 | T9 | Landlord UX fixes: login now hard-navigates to role dashboard (fixes blank dashboard until refresh for all roles); property form no longer asks for area, location details auto-fill from map pin (reverse geocode) and manual edits place an approximate pin with “not precise” warning; photo upload fixed by correcting Cloudinary cloud name in local `.env.local` (verified real upload works) and surfacing upload errors/HEIC support. Committed as `4e1d12f` and pushed to `origin/main` (GitHub `clauseymose/Nyumba-Sure`). |
| 2026-12-15 | T8 | Git repository initialized on `main` (Git 2.56.1 installed via winget). Added `.env` to `.gitignore` (`.env.local` already ignored; `.env.example` template kept). Committed all 258 project files as `f4650f9`; verified no `.env`/`.env.local`/secrets staged. |
| 2026-12-15 | T1 | Created AGENTS.md capturing project audit, implemented features, gaps, and task plan. |
| 2026-12-15 | T2 | Branding unified to "Nyumba Sure": `package.json`/`package-lock.json` name `nyumba-sure`, `site.ts` (name, description, supportEmail), `pwa.ts`, `manifest.json` name/short_name/description, Footer, landing/auth headings, seed emails `@nyumbasure.com`, Cloudinary upload folder `nyumba-sure/properties`, README written. External env values (Cloudinary cloud/preset) left untouched. Remaining legacy string exists only in `.env.local` (not committed). |
| 2026-12-15 | T7 | Verification complete: typecheck and production build pass; lint clean (1 pre-existing warning). Fixed ESLint config (`next/core-web-vitals`), moved settings page to `/landlord/settings`, moved `middleware.ts` → `src/middleware.ts` so route protection actually runs (verified 307 redirects for admin/landlord/onboarding when logged out). Production smoke tests passed for pages, AI search API, maps validation, and booking validation (missing terms, past date, email required). Note: local DB currently has no approved properties (API returned 0 rows) — not a code issue. |
| 2026-12-15 | T6 | Extra features completed: AI search wired end-to-end and made client-safe (pure parser + server resolver + `/api/ai-search/parse` + rendered `AISearchBar` on `/tenant`); property filtering extended with `amenities[]` (`hasEvery`) and city-or-estate fallback, with matching URL serialization/API parsing; geo utilities and map APIs verified and input validation hardened. `npx tsc --noEmit` passes. |
| 2026-12-15 | T5 | PWA assets and manifest fixed: generated branded icons (72/96/128/192/512) and screenshots (desktop 1280x720, mobile 390x844); manifest updated with id/scope/lang/categories, all referenced assets verified present; `layout.tsx` metadata icons added; production build succeeded, next-pwa regenerated `public/sw.js` and auto-register output. |
| 2026-12-15 | T4 | Monetization audit: no payment, billing, subscription, commission, or paywall code/dependencies exist in `src/` or `prisma/`; only the free-to-use statement in `/terms`. Confirmed no monetization now or in the future. |
| 2026-12-15 | T3 | Tenant booking requirements implemented: Prisma enum `ContactMethod` + `Booking.contactMethod` (default phone) + `Booking.termsAccepted` (default false), migration `20261215090000_add_booking_contact_terms` applied; booking zod schema + date utils; new custom `BookingCalendar` (past days disabled, line-through, aria-disabled, prev month blocked at current month); `BookingModal` rewritten with contact method selector, conditional email, terms checkbox + `/terms` page, submit disabled until valid/terms checked; `POST /api/bookings` validates all fields + approved property/landlord match; landlord booking card/table/API return & display preferred contact method with WhatsApp link. Fixed pre-existing TS blockers (`tsconfig.json`, `MapSearchLayout`, `VirtualizedTable`); `npx tsc --noEmit` passes. |
