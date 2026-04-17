# Careered-in — UI Architecture

> This document is the source of truth for how the UI should look and behave. When making any UI change — new screen, component, style update — read this file first and follow it exactly. Do not introduce patterns not described here without updating this document.

---

## 1. Design Philosophy

Careered-in is a parenting tool, not a toy. The UI should feel:
- **Calm and trustworthy** — parents are making decisions about their children's futures
- **Clean and data-forward** — assessment results are the hero, not decoration
- **Focused** — one task per screen, no clutter
- **Accessible** — readable at a glance, works on laptop and tablet

Avoid: bright gradients, over-animated transitions, gamification chrome, overly playful copy.

---

## 2. Design Tokens

All values come from CSS custom properties defined in `src/index.css`. Never hardcode colours or shadows — always use variables.

### Colours

| Token | Light | Dark | Usage |
|---|---|---|---|
| `--bg` | `#ffffff` | `#16171d` | Page background |
| `--text` | `#6b6375` | `#9ca3af` | Body text, secondary labels |
| `--text-h` | `#08060d` | `#f3f4f6` | Headings, strong labels |
| `--border` | `#e5e4e7` | `#2e303a` | Dividers, input borders, card borders |
| `--accent` | `#aa3bff` | `#c084fc` | Primary action buttons, links, active states, skill bar fill, tags |
| `--accent-bg` | `rgba(170,59,255,0.10)` | `rgba(192,132,252,0.15)` | Tag backgrounds, highlight chips |
| `--accent-border` | `rgba(170,59,255,0.50)` | `rgba(192,132,252,0.50)` | Tag borders, focused input rings |
| `--code-bg` | `#f4f3ec` | `#1f2028` | Code blocks, subtle surface fills |
| `--social-bg` | `rgba(244,243,236,0.50)` | `rgba(47,48,58,0.50)` | Phase 2 social feed cards |
| `--shadow` | See css | See css | Card elevation |

### Typography

| Token | Value | Usage |
|---|---|---|
| `--sans` | `system-ui, 'Segoe UI', Roboto, sans-serif` | All body text |
| `--heading` | same as `--sans` | All headings |
| `--mono` | `ui-monospace, Consolas, monospace` | Code, counters, numeric data |

| Element | Size | Weight | Letter-spacing |
|---|---|---|---|
| `h1` | 56px (desktop) / 36px (≤1024px) | 500 | −1.68px |
| `h2` | 24px (desktop) / 20px (≤1024px) | 500 | −0.24px |
| `h3` | 18px | 600 | 0 |
| Body | 18px (desktop) / 16px (≤1024px) | 400 | 0.18px |
| `code` / numeric | 15px | 400 | 0 |

Line height: `145%` for body text.

### Spacing

Use multiples of 8px. Common values:
- `8px` — tight gap between related items (form label to input)
- `16px` — standard gap between form fields, card padding
- `24px` — section gap, card-to-card spacing
- `32px` — section heading margin, page padding
- `48px` — between major page sections

### Border radius

- Inputs, buttons, small chips: `8px`
- Cards: `12px`
- Tags/pills: `999px` (fully rounded)

---

## 3. Layout

### Page container

The app is centred in a `1126px` max-width column, with a 1px border on both sides (`border-inline: 1px solid var(--border)`). This creates a "page within a page" effect.

```css
#root {
  width: 1126px;
  max-width: 100%;
  margin: 0 auto;
  border-inline: 1px solid var(--border);
  min-height: 100svh;
}
```

All screens render inside `#root`. Do not create full-bleed layouts that break out of this container.

### Responsive breakpoint

One breakpoint: `1024px`. Below this, font sizes shrink and layouts stack vertically. No mobile-first — desktop is primary; graceful degradation to tablet.

### Screen-level layout patterns

**Auth screens** (`/login`, `/register`) — centred card:
```
page
  └── .auth-container  (max-width: 400px, centred, padding: 48px 32px)
        ├── h1 (app name)
        ├── h2 (screen title)
        ├── form
        └── footer link
```

**App screens** (`/dashboard`, `/child/*`, `/assessment/*`) — full-width content:
```
page
  └── .dashboard | .form-container | .assessment-container
        ├── header (nav bar)
        └── main (scrollable content)
```

---

## 4. Component Catalogue

### Buttons

**Primary button** — used for the single most important action per screen.
```css
background: var(--accent);
color: #fff;
border: none;
border-radius: 8px;
padding: 10px 20px;
font-size: 15px;
font-weight: 600;
cursor: pointer;
```
Disabled state: `opacity: 0.5; cursor: not-allowed`.

**Secondary / ghost button** — for less prominent actions.
```css
background: transparent;
color: var(--accent);
border: 1px solid var(--accent-border);
border-radius: 8px;
padding: 10px 20px;
```

**Danger button** — destructive actions (delete, remove).
```css
background: #ef4444;
color: #fff;
```

**Link-style action** — inline navigation inside text. Use `<Link>` from React Router, styled with `color: var(--accent); text-decoration: underline`.

### Inputs

All form inputs share this base style:
```css
width: 100%;
box-sizing: border-box;
border: 1px solid var(--border);
border-radius: 8px;
padding: 10px 14px;
font-size: 15px;
color: var(--text-h);
background: var(--bg);
outline: none;

/* focus */
border-color: var(--accent);
box-shadow: 0 0 0 3px var(--accent-bg);
```

`<select>` follows the same style. Use native HTML select — no custom dropdown library.

### Cards

Standard card used for data items, strengths, improvement areas, recommendations:
```css
border: 1px solid var(--border);
border-radius: 12px;
padding: 20px 24px;
background: var(--bg);
box-shadow: var(--shadow);
```

Cards that represent positive outcomes (strengths): add a subtle left border `border-left: 3px solid var(--accent)`.

Cards that represent improvement areas: add `border-left: 3px solid #f59e0b` (amber).

Cards that represent a focus/goal: add `border-left: 3px solid #10b981` (green).

### Tags / Chips

Used for `career_aptitude_tags` and category labels:
```css
display: inline-flex;
align-items: center;
padding: 4px 12px;
border-radius: 999px;
background: var(--accent-bg);
border: 1px solid var(--accent-border);
color: var(--accent);
font-size: 13px;
font-weight: 500;
```

### Skill Bars

Used on the Assessment screen. Each row:
```
skill-label (fixed 180px width)    skill-bar-track (flex-1)    skill-score (40px right)
```

Track: `height: 8px; border-radius: 4px; background: var(--border)`.
Fill: `background: var(--accent); border-radius: 4px; transition: width 0.4s ease`.

### Navigation / Header

App header (authenticated screens):
```
header
  ├── Logo/app name (left) — h1 or strong styled as brand mark
  └── Right side: user greeting + Log out button
```

Back navigation: Always use a `← Dashboard` or `← Back` link at the top-left of sub-screens. This is a plain link, not a button. Never use the browser back button programmatically.

### Empty States

When a list has no items:
```
.empty-state
  ├── <p> descriptive message
  └── <Link> primary CTA to create the first item
```

Style: `text-align: center; padding: 48px 24px; color: var(--text)`.

### Loading States

Use a plain text placeholder: `<p>Loading...</p>`. Do not use spinners or skeleton screens in Phase 1. Keep it minimal.

### Error Messages

Inline form errors:
```css
.error {
  color: #ef4444;
  font-size: 14px;
  margin-top: 8px;
}
```

Page-level errors (no data found): render inside `.form-container` with a back link and a descriptive message. No modal alerts — never use `window.alert()` except as a last resort fallback.

---

## 5. Screen Specifications

### `/login` — Login

**Purpose:** Parent signs in.

**Layout:** `.auth-container` centred card.

**Elements:**
- `h1` — "Careered-in" (brand)
- `h2` — "Welcome back"
- Form: `email` input, `password` input
- Error message (conditional)
- Primary button: "Log in" / "Logging in…" (disabled while loading)
- Footer link: "Don't have an account? Sign up" → `/register`

**Behaviour:** On success, store `token` and `user` in `localStorage`, redirect to `/dashboard`.

---

### `/register` — Register

**Purpose:** Parent creates account.

**Layout:** `.auth-container` centred card.

**Elements:**
- `h1` — "Careered-in"
- `h2` — "Create your account"
- Form: `name`, `email`, `password` inputs
- Error message (conditional)
- Primary button: "Create account" / "Creating account…"
- Footer link: "Already have an account? Log in" → `/login`

---

### `/dashboard` — Parent Dashboard

**Purpose:** Overview of all children. Entry point after login.

**Layout:** `.dashboard` full-width.

**Header:**
- Left: app name/logo
- Right: "Hi, {user.name}" + "Log out" ghost button

**Main content:**
```
Section header row
  ├── h2 "Your Children"
  └── "+ Add Child" primary button → /child/add

Children grid (2-column on desktop, 1-column on mobile)
  └── ChildCard × N
        ├── child.name  (h3)
        ├── "Grade {grade}"
        └── Actions row: "View profile" link | "View assessment" link

Empty state (if no children)
  └── "No children added yet. Add your first child to get started"
```

**Grid:** `display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px`. Collapses to 1 column at ≤640px.

---

### `/child/add` — Add Child

**Purpose:** Parent adds a new child profile.

**Layout:** `.form-container` (max-width: 560px, left-aligned with padding).

**Elements:**
- Back link: `← Dashboard`
- `h2` — "Add a child"
- Form fields: Name, Date of birth, Grade, School name, School type (select: public/private/homeschool), Country
- Primary button: "Add Child" / "Adding…"

---

### `/child/:id` — Child Profile

**Purpose:** View and edit a child's academic records and activities. Trigger AI assessment.

**Layout:** `.form-container`.

**Structure:**
```
← Dashboard                          View Assessment →
h2 "Child Profile"

── Section: Academic Records ──────────────────────
h3 "Academic Records"
List of existing records (ul > li)
  └── "{subject} — {score}/{max_score} ({year}, {term})"

Add record form (inline below list):
  Subject | Score | Out of | Term | Year → "Add Record" button

── Section: Activities & Interests ─────────────────
h3 "Activities & Interests"
List of existing activities
  └── "{name} ({category}) — {years_active}yr"

Add activity form (inline):
  Category select | Activity name | Years active → "Add Activity" button

── CTA ──────────────────────────────────────────────
Primary button: "Generate AI Assessment" / "Generating assessment…"
  (full-width, bottom of page)
```

**Generate button** is the `.generate-btn` class — always at the bottom, visually distinct (full-width, accent colour).

---

### `/assessment/:id` — Skill Assessment

**Purpose:** Display AI-generated assessment results for a child.

**Layout:** `.assessment-container` (max-width 720px, centred or left-aligned with padding).

**Structure:**
```
← Dashboard

Assessment header row
  ├── h2 "Skill Assessment"
  └── "Generated {date}" (muted text, right-aligned)

Career aptitude tags (tag chips row)

── Section: Skill Snapshot ─────────────────────────
h3 "Skill Snapshot"
8× skill bar rows (Analytical Thinking … Physical/Kinesthetic)

── Section: Strengths ──────────────────────────────
h3 "Strengths"
3× strength cards (accent left border)
  ├── skill name (strong)
  └── evidence text

── Section: Areas to Improve ───────────────────────
h3 "Areas to Improve"
3× improvement cards (amber left border)
  ├── area name (strong)
  ├── observation
  └── "Action: {action}" (muted, smaller text)

── Section: 6-Month Focus ──────────────────────────
h3 "6-Month Focus"
1× focus card (green left border)
  └── recommendation text

── CTA ─────────────────────────────────────────────
Secondary button/link: "Update records & re-assess" → /child/:id
```

**No assessment state:** Show error message + link to child profile. Do not show a broken/empty layout.

---

## 6. Planned Screens (Phase 1.5 & 2)

Design these when building. Follow all tokens and patterns above.

| Route | Screen | Notes |
|---|---|---|
| `/child/:id/upload` | Document Upload | File drop zone + preview. Triggers OCR pipeline. Show upload progress. |
| `/assessment/:id/history` | Assessment History | Timeline of past assessments. Trend indicators (arrow up/down) per skill. |
| `/feed` | Achievement Feed | Phase 2. Card-based feed. LinkedIn-style post cards. |
| `/sessions` | Expert Sessions | Phase 2. Grid of session cards with career domain tags. |
| `/profile` | Parent Profile | Avatar, name, email, subscription tier, connected children. |

---

## 7. Routing & Navigation Rules

- All authenticated routes are wrapped in `<PrivateRoute>` — check `localStorage.getItem('token')`.
- Unauthenticated users redirect to `/login`.
- The default route `*` redirects to `/login`.
- Back navigation is always an explicit `← Label` link, never `navigate(-1)`.
- After a create/update action, navigate programmatically using `useNavigate`.

---

## 8. Data Display Rules

- **Dates:** Use `toLocaleDateString()` — no raw ISO strings shown to users.
- **Scores:** Always show as `{score}/{max_score}`, never as a bare number.
- **Skill scores:** Always `{n}/10` alongside the bar.
- **Grade:** Prefix with "Grade " — e.g. "Grade 9".
- **Tags:** Always render as pill chips, never as plain text.
- **Empty lists:** Always show an empty state message — never render a blank section.
- **Numbers in forms:** Use `type="number"` inputs. Don't use text inputs and parse manually.
- **Percentages / skill bars:** `skills[key] * 10` to get percentage width. Animate with CSS transition.

---

## 9. What NOT to Do

- Do not use any UI component library (no MUI, Chakra, Shadcn, etc.). All styling is custom CSS via class names.
- Do not use inline `style={{}}` except for dynamic values (e.g. skill bar width). All other styles go in CSS.
- Do not use `window.alert()` or `window.confirm()` for user feedback — use inline error states.
- Do not use `navigate(-1)` — always navigate to a specific named route.
- Do not add loading spinners — use text placeholders.
- Do not add dark mode toggles — respect `prefers-color-scheme` automatically (already handled in `index.css`).
- Do not add animations beyond skill bar fill transitions and button hover states.
- Do not create new CSS files per component — add classes to the relevant screen's stylesheet or to `index.css` if truly global.
- Do not use `position: fixed` for anything in Phase 1 except a future sticky header if needed.

---

## 10. Adding a New Screen Checklist

When building a new screen, verify:

- [ ] Uses one of the defined layout classes (`.auth-container`, `.form-container`, `.assessment-container`, or a new class following the same spacing rules)
- [ ] All colours use CSS variables from `index.css`
- [ ] Back navigation link is present at top-left
- [ ] Loading state is handled with a text placeholder
- [ ] Error state is handled with an inline message, not `alert()`
- [ ] Empty list states are handled
- [ ] Route is added to `App.tsx` with `<PrivateRoute>` if authenticated
- [ ] Form inputs use `required` attributes where applicable
- [ ] Submit button is disabled while loading with descriptive loading text
- [ ] The screen is responsive at ≤1024px
