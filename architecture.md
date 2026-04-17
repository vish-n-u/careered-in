# Careered-in — App Architecture

---

## UI Design System

### Design Philosophy
Warm, nurturing, and trustworthy. Parents are sharing sensitive data about their children — the app needs to feel like a trusted advisor, not a cold analytics tool. Every visual decision should reinforce safety, clarity, and optimism.

**Three words that guide every UI decision:** Warm · Clear · Hopeful

---

### Colour Palette

| Token | Light mode | Dark mode | Usage |
|---|---|---|---|
| `--accent` | `#e07428` (amber-orange) | `#f0954a` (light amber) | CTAs, links, highlights |
| `--accent-bg` | `rgba(224,116,40,0.09)` | `rgba(240,149,74,0.13)` | Tag fills, hover states |
| `--accent-border` | `rgba(224,116,40,0.38)` | `rgba(240,149,74,0.40)` | Tag borders, focus rings |
| `--bg` | `#fefcf7` (warm cream) | `#1c1813` (warm dark) | Page background |
| `--border` | `#ede8df` | `#332b22` | Dividers, card edges |
| `--code-bg` | `#f5f0e8` | `#241e18` | Secondary surface |
| `--text` | `#7a6a5a` (warm brown-gray) | `#a09080` | Body copy, labels |
| `--text-h` | `#1c1006` (warm near-black) | `#f5ede4` (warm off-white) | Headings, strong text |
| `--shadow` | warm-tinted soft shadows | deeper warm shadows | Card elevation |

**Avoid:** cold blues, stark black/white, flat greys. Every neutral should have warmth baked in.

---

### Typography
- **Font:** System UI stack — `system-ui, 'Segoe UI', Roboto, sans-serif`
- **Headings:** weight 700, tight letter-spacing (`-0.4px` to `-1.68px`)
- **Body:** 18px / 145% line-height, `0.18px` letter-spacing
- **Labels / eyebrows:** 11–13px, weight 600–700, uppercase, wide letter-spacing
- **Mono:** `ui-monospace, Consolas` — used for dates, scores, code

---

### Screen Inventory & Flows

```
/login          Auth — Login
/register       Auth — Register
/welcome        Onboarding — 4-step welcome (new users only, after register)
/profiles       Profile Select — Netflix-style child selector (after login)
/dashboard      Dashboard — card grid of all children (manage/edit)
/child/add      Add Child — form
/child/:id      Child Profile — records, activities, generate assessment
/assessment/:id Assessment — skill snapshot, strengths, gaps, roadmap
```

**User flows:**
```
New parent:  Register → /welcome → /child/add → /profiles
Returning:   Login    → /profiles → /child/:id or /assessment/:id
```

---

### Key Screen Design Notes

#### `/welcome` — Onboarding
- Full-screen warm cream background with soft amber radial glows
- 4 slides: Welcome → The Problem → How It Works → Ready to Start
- Animated orbs on step 1, stat cards on step 2, step cards on step 3, pulsing ring on step 4
- Pill-style dot progress indicator (active dot expands to pill)
- Slide-in/slide-out animation on step change
- "Skip for now" always visible top-right
- Final CTA lands on `/child/add`

#### `/profiles` — Profile Select
- Full-screen warm dark (`#110e0a`) with amber radial glows and edge vignette
- Avatar tiles: rounded squares with deterministic warm gradients per child name
- Hover: spring scale-up `(1.09)`, white border, warm glow
- `+ Add Child` tile uses dashed amber border
- `Manage Profiles` link at bottom → `/dashboard`

#### `/child/:id` — Child Profile
- Two-column inline form grids for records and activities
- Data shown as pill-list before the form
- Single large "Generate AI Assessment" CTA at bottom

#### `/assessment/:id` — Assessment
- Career aptitude tags as amber chip pills
- Skill bars with warm amber fill
- Three-column card grid: strengths (amber left-border), improvements (gold), focus (green)

---

### Component Conventions

| Class | Purpose |
|---|---|
| `.btn-primary` | Amber filled CTA button |
| `.btn-ghost` | Transparent + amber border |
| `.btn-danger` | Red destructive action |
| `.back-link` | `← Back` navigation link |
| `.field` | Label + input wrapper |
| `.inline-form` | 2-col grid form for compact data entry |
| `.data-list` | Pill list of records/activities |
| `.card.strength` | Amber left-border assessment card |
| `.card.improvement` | Gold left-border assessment card |
| `.card.focus` | Green left-border full-width card |
| `.tag` | Career aptitude pill chip |
| `.skill-row` | Label + bar + score in a grid row |

---

### Animation Principles
- **Entrance:** `translateY(18px) → 0` with `cubic-bezier(0.22, 1, 0.36, 1)` — fast settle, no bounce
- **Spring scale:** `cubic-bezier(0.34, 1.56, 0.64, 1)` — only for profile avatar hovers
- **Transitions:** 0.2s for colour/opacity, 0.25–0.28s for positional
- **Avoid:** long animations (>400ms), aggressive bounces on functional UI

---

## Problem Statement
Parents and kids under 18 don't understand the child's skillset, can't set a career path early enough, and don't know the right steps to achieve a career goal. This app solves that through AI-driven skill assessment, progress tracking, and eventually a social layer for sharing achievements and learning from experts.

---

## Product Phases

```
Phase 1 (MVP — 3 months)
  ├── Auth (parent accounts)
  ├── Child profile + data entry (grades, activities)
  ├── AI skill assessment engine
  └── Dashboard (skill snapshot, strengths, recommendations)

Phase 1.5 (Polish — 1 month)
  ├── Document upload + OCR (report card scanning)
  ├── Assessment history + trend charts
  └── Push notifications

Phase 2 (Social — 3 months)
  ├── Achievement feed (LinkedIn-style)
  ├── Parent connections/follows
  ├── Expert sessions (recorded first, live later)
  └── Comments, reactions
```

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      CLIENTS                            │
│   Mobile App (React Native)  │  Web App (React)         │
└──────────────────┬──────────────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────────────┐
│                  API GATEWAY                            │
│         (AWS API Gateway or Kong)                       │
│   Rate limiting, Auth validation, Request routing       │
└──────┬──────────┬──────────┬──────────┬─────────────────┘
       │          │          │          │
┌──────▼───┐ ┌───▼────┐ ┌───▼────┐ ┌───▼──────────┐
│  Auth    │ │  Core  │ │   AI   │ │    Social    │  ← Phase 2
│ Service  │ │  API   │ │Service │ │   Service    │
└──────────┘ └───┬────┘ └───┬────┘ └──────────────┘
                 │          │
         ┌───────▼──┐  ┌────▼─────┐
         │PostgreSQL│  │ Claude   │
         │ (primary)│  │   API    │
         └──────────┘  └──────────┘
         ┌───────────┐  ┌──────────┐
         │   Redis   │  │   S3     │
         │  (cache)  │  │(storage) │
         └───────────┘  └──────────┘
```

---

## Service Breakdown

### Auth Service
- Parent registration / login
- JWT token issuance + refresh
- Role management (parent, child view in future, admin)
- OAuth (Google / Apple sign-in)
- **Tech:** Supabase Auth or custom Node.js + JWT

### Core API (Phase 1)
- Parent + child profile CRUD
- Academic record storage
- Document upload to S3 + OCR trigger
- Assessment history
- Notifications
- **Tech:** Node.js + Express (first version), migrate to Python FastAPI if AI workload grows

### AI Service (Phase 1)
Kept as a separate service so models, prompts, and scaling are fully independent from the main API.
- Receives normalized child profile from Core API via job queue
- Runs Claude API calls
- Parses + validates structured JSON output
- Stores assessments back to DB
- Re-runs when new academic data is added
- **Tech:** Node.js (first version) or Python FastAPI + Claude API
- **Async:** Celery + Redis queue (assessments run in background, parent gets push notification when done)

### Social Service (Phase 2 — design DB schema now, build later)
- Achievement/post feed
- Follow/connect between parent accounts
- Expert session scheduling + video
- Comments, reactions, notifications
- **Tech:** Node.js + Socket.io for real-time feed

---

## Database Schema

### Phase 1 Tables

```sql
users  -- parents
  id, email, password_hash, name, avatar_url,
  created_at, subscription_tier

children
  id, parent_id, name, dob, grade,
  school_name, school_type, country

academic_records
  id, child_id, subject, score, max_score,
  grade_period, term, year, record_type,
  source (manual | ocr), raw_file_url, created_at

activities
  id, child_id, category, name,
  proficiency_level, years_active, is_current

ai_assessments
  id, child_id, version, generated_at,
  skill_snapshot JSONB,
  strengths JSONB,
  weaknesses JSONB,
  recommendations JSONB,
  career_aptitude_tags TEXT[],
  model_used, prompt_version
```

### Phase 2 Tables (create now, populate later)

```sql
posts
  id, author_id (parent), child_id,
  content, media_urls TEXT[],
  post_type (achievement | milestone | general),
  visibility (public | followers | private),
  created_at

connections
  id, requester_id, addressee_id,
  status (pending | accepted | blocked), created_at

expert_sessions
  id, expert_id, title, description,
  session_type (live | recorded),
  scheduled_at, video_url, duration_mins,
  career_domain, tags TEXT[]

session_registrations
  id, session_id, parent_id, child_id,
  registered_at, attended BOOLEAN

reactions
  id, post_id, user_id, type (like | celebrate | insightful)

comments
  id, post_id, author_id, content, created_at
```

---

## File Storage (S3)

```
careered-in/
├── documents/
│   └── {child_id}/
│       └── {year}-{term}-report.pdf   ← raw uploads
├── avatars/
│   └── {user_id}/profile.jpg
└── session-recordings/                ← phase 2
    └── {session_id}/video.mp4
```

---

## AI Pipeline

```
Parent submits new data
        │
        ▼
[Core API] stores raw data in DB
        │
        ▼
[Job Queue - Redis]
  "assessment_needed" event pushed
        │
        ▼
[AI Service] pulls full child profile
        │
        ▼
Normalize data → Build structured prompt → Call Claude API
        │
        ▼
Parse JSON response → Validate schema
        │
        ▼
Store result in ai_assessments table
        │
        ▼
Push notification to parent
"Your child's skill assessment is ready"
```

### Why Async?
Claude API calls take 5–15 seconds. Parents should never wait on a loading screen. They submit data, get a push notification when the assessment is ready.

### Prompt Structure
Normalize all child data into a structured JSON before sending to Claude:

```json
{
  "child": { "age": 14, "grade": "9th", "school_type": "public" },
  "academics": [
    { "subject": "Mathematics", "score": 82, "trend": "improving" },
    { "subject": "English", "score": 91, "trend": "stable" },
    { "subject": "Science", "score": 74, "trend": "declining" }
  ],
  "activities": [
    { "type": "sport", "name": "Basketball", "years": 3 },
    { "type": "creative", "name": "Sketching", "years": 1 }
  ]
}
```

Claude is prompted to return structured JSON with:
- Skill snapshot (8 dimensions rated 1–10)
- Top 3 strengths with evidence
- Top 3 improvement areas with specific next steps
- 3–5 career aptitude tags
- One 6-month focus recommendation

**Skill dimensions:** Analytical thinking, Creative thinking, Communication, Leadership, Technical aptitude, Persistence, Social intelligence, Physical/kinesthetic

---

## Frontend Structure (React / React Native)

```
src/
├── screens/
│   ├── auth/         Login, Register, Onboarding
│   ├── dashboard/    Main parent dashboard
│   ├── child/        Child profile, add/edit
│   ├── assessment/   Skill snapshot, history
│   ├── upload/       Document upload flow
│   └── social/       Phase 2 — feed, sessions
│
├── components/
│   ├── charts/       RadarChart, TrendLine
│   ├── cards/        SkillCard, RecommendationCard
│   └── shared/       Button, Input, Modal
│
├── services/
│   ├── api.js        Axios instance + interceptors
│   ├── auth.js       Token management
│   └── storage.js    Local cache
│
└── store/            Zustand or Redux Toolkit
    ├── authSlice
    ├── childSlice
    └── assessmentSlice
```

---

## Infrastructure

| Environment | Stack |
|-------------|-------|
| Development | Docker Compose (all services local) |
| Staging | Railway or Render |
| Production | AWS (ECS, RDS PostgreSQL, ElastiCache Redis, S3) |
| CI/CD | GitHub Actions → staging on push, manual promote to prod |

---

## First Version Stack (Simplified)

Since the first version uses React + Node.js:

```
Frontend:   React (web) — move to React Native later
Backend:    Node.js + Express (monolith first, split later)
Database:   PostgreSQL (via Supabase — gives you DB + Auth + Storage)
AI:         Claude API (claude-sonnet-4-6)
Storage:    Supabase Storage (S3-compatible)
Queue:      Skip for v1 — run AI calls synchronously with a loading state
```

Supabase handles DB, Auth, and file storage in one place — ideal for getting v1 out fast without managing infra.

---

## Key Architectural Decisions

1. **AI Service is decoupled from Core API** — they talk only through the job queue. Swap models, version prompts, or scale AI independently without touching the main app.

2. **Phase 2 DB tables exist from day one** — no schema rewrites when the social layer is built.

3. **Async AI processing** — never block the UI on an AI call.

4. **OCR is Phase 1.5, not Phase 1** — validate the AI assessment value first with manual data entry before automating input.

5. **Monolith first** — start with one Node.js backend, extract services only when there's a real scaling or isolation reason to do so.
