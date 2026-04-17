# Careered.in — Improvements Tracker

Status legend: `[ ]` todo · `[~]` in progress · `[x]` done

---

## Auth — Login & Register

### Login Page
- [ ] Google OAuth sign-in button
- [ ] Apple sign-in button (important for iOS users)
- [ ] "Forgot password" link → email reset flow
- [ ] "Remember me" checkbox (extend JWT to 30 days)
- [ ] Show/hide password toggle
- [ ] Form validation feedback inline (not just on submit)
- [ ] Redirect to originally intended page after login (not always /dashboard)
- [ ] Rate limiting on login endpoint (prevent brute force)

### Register Page
- [ ] Google OAuth sign-up (skip password entirely)
- [ ] Email verification — send confirmation email before allowing access
- [ ] Password strength indicator
- [ ] Terms of service + privacy policy checkbox (required before COPPA compliance)
- [ ] Show/hide password toggle

### Auth — Backend
- [ ] Password reset endpoint (`POST /api/auth/forgot-password`, `POST /api/auth/reset-password`)
- [ ] Email verification endpoint + token
- [ ] Refresh token endpoint (currently tokens just expire)
- [ ] Rate limiting middleware on all auth routes
- [ ] Supabase Row Level Security (RLS) policies on all tables — currently any authenticated request can read any row

---

## Dashboard

- [ ] Show child's age alongside grade
- [ ] Show date of last assessment on each child card
- [ ] Show career aptitude tags on child card (from latest assessment)
- [ ] Child avatar / photo upload
- [ ] Edit child button on card
- [ ] Delete child (with confirmation modal)
- [ ] Notification bell (for when new assessment is ready)
- [ ] Empty state illustration — not just text
- [ ] Search / filter if parent has many children
- [ ] "What to do next" prompt for children with no records yet

---

## Add Child Page

- [ ] Date of birth picker with better UX (not raw date input)
- [ ] Auto-calculate and display age from DOB as user types
- [ ] Grade options as a dropdown (not free text) — reduces inconsistent data
- [ ] Country dropdown (standardised list) instead of free text

---

## Child Profile Page

- [ ] Edit child details (name, grade, school) — no way to edit currently
- [ ] Delete individual academic records
- [ ] Edit individual academic records
- [ ] Delete individual activities
- [ ] Edit activities (toggle is_current, update proficiency)
- [ ] Inline trend indicator next to each subject (↑ ↓ →) based on previous entries
- [ ] Bulk import records from CSV
- [ ] Document upload for report card (OCR — Phase 1.5)
- [ ] Show child's age and school at the top of the page
- [ ] Proficiency level field actually wired into the activity form (field exists in DB but not in UI)
- [ ] `is_current` toggle for activities
- [ ] Confirmation before triggering assessment (warn if data is sparse)
- [ ] Assessment loading state should be a proper overlay, not just a disabled button

---

## Assessment Page

- [ ] Radar / spider chart for the 8 skill dimensions (visual, not just bars)
- [ ] Show child's name at the top
- [ ] Compare with previous assessment — show which skills improved/declined
- [ ] "Re-generate" button directly on the assessment page
- [ ] PDF export / share button (parents want to show this to teachers)
- [ ] Skeleton loading state instead of plain "Loading…" text
- [ ] Assessment history tab — see all past assessments in one place
- [ ] Colour coding on skill bars (red < 4, amber 4–6, green > 6)
- [ ] Explanation tooltip on each skill dimension ("What is Analytical Thinking?")

---

## Database / Schema

- [ ] **Supabase RLS policies** — critical before going live. Currently any authenticated user can query any row.
  ```sql
  -- Example for children table
  alter table children enable row level security;
  create policy "Parents can only access their own children"
    on children for all using (parent_id = auth.uid());
  ```
- [ ] Add `updated_at` column to `users`, `children`, `academic_records`
- [ ] Index on `academic_records(child_id, year)` for faster queries
- [ ] Index on `ai_assessments(child_id, generated_at)`
- [ ] `activities` table missing `updated_at`
- [ ] `users` table needs `email_verified boolean default false`
- [ ] `users` table needs `password_reset_token` and `password_reset_expires` columns
- [ ] Consider adding `deleted_at` (soft delete) instead of hard deleting children/records
- [ ] Phase 2 tables need RLS policies before any social feature goes live

---

## Backend / API

- [ ] Input sanitisation middleware — strip unexpected fields, prevent injection
- [ ] Global rate limiting (express-rate-limit) on all routes
- [ ] Helmet.js for HTTP security headers
- [ ] Request validation library (Joi or Zod) — currently validation is manual and inconsistent
- [ ] Pagination on `GET /api/children/:id/records` — will be slow with many records
- [ ] `GET /api/auth/me` endpoint — frontend needs a way to verify token + fetch current user
- [ ] ANTHROPIC_API_KEY missing from .env — assessment endpoint will fail until added
- [ ] JWT_SECRET still set to placeholder — must be changed before any real users
- [ ] Error logging service (e.g. Sentry) — console.error is not enough in production
- [ ] Assessment endpoint needs a timeout + retry if Claude API is slow
- [ ] Prevent duplicate assessment generation (lock if one is already running for a child)

---

## Frontend — General

- [ ] Global error boundary — unhandled errors currently crash the whole page
- [ ] 404 page — unknown routes just redirect to login with no message
- [ ] Toast notification system — success/error feedback (currently uses `alert()` in one place)
- [ ] Loading skeleton components — plain "Loading…" text is not good UX
- [ ] Mobile responsiveness — currently untested on small screens
- [ ] `GET /api/auth/me` call on app load to validate token (token could be expired but still in localStorage)
- [ ] Axios error interceptor — auto-redirect to login on 401 responses
- [ ] Environment variable for API base URL (currently hardcoded to `localhost:5000`)

---

## Security

- [ ] Supabase RLS (see Database section — most critical item overall)
- [ ] `routes/.env` file still exists with old credentials — must be deleted
- [ ] JWT_SECRET must be replaced with a real random secret before launch
- [ ] HTTPS enforced in production
- [ ] `.env` added to frontend `.gitignore` if any env vars are ever added there
- [ ] CORS origin should be an environment variable, not hardcoded

---

## Nice-to-Have (post-launch)

- [ ] Dark mode
- [ ] Onboarding flow for new parents (guided 3-step setup)
- [ ] In-app changelog / what's new
- [ ] Multi-language support (large market in non-English-speaking countries)
- [ ] Parent can invite another parent/guardian to co-manage a child's profile
