# Careered.in — Product Document

## What We're Building

Most parents don't have a clear picture of their child's strengths and weaknesses until it's too late to act on them. By the time a kid reaches 16–17 and has to make real career decisions, neither the parent nor the child has enough self-knowledge to make a good choice — and neither knows what steps to take to get there.

Careered.in solves this by giving parents a single place to track their child's academic journey, understand their skill profile through AI analysis, and discover the right actions to take at the right time.

Longer term, it becomes a community — where parents share achievements, and kids learn from people who've already walked the path they're considering.

---

## Who It's For

**Primary user: Parents** of children aged 8–18.
- They pay, they input data, they read the reports
- They are anxious about their child's future and willing to act if given clear guidance

**Secondary user: The child (13+)**
- Older kids should be able to view their own assessment
- They need to feel empowered, not surveilled

---

## The Core Problem We Solve

| Problem | How we solve it |
|---|---|
| Parents don't know their child's true strengths | AI maps skills from grades + activities |
| Generic career advice that doesn't fit the child | Personalised assessment based on real data |
| No visibility into improvement over time | Assessment history shows progress across terms |
| Don't know what to do next | Specific, actionable recommendations per child |
| Isolation — no one to learn from | Expert sessions + parent community (Phase 2) |

---

## Product Phases

### Phase 1 — AI Skill Assessment (current)
The core product. Get it right before adding anything else.

### Phase 2 — Social & Community Layer
LinkedIn-style achievement feed + expert sessions.

### Phase 3 — Career Roadmaps
Detailed step-by-step paths toward specific careers, personalised to the child's current profile.

---

## Phase 1 Features (MVP)

### 1. Parent Accounts
- Email + password registration and login
- JWT-based auth, sessions persist for 7 days
- Single parent account can manage multiple children

### 2. Child Profiles
Each child has a profile capturing:
- Name, date of birth, current grade
- School name, type (public / private / international / homeschool), country

### 3. Academic Records
Parents manually enter grades per subject per term/year.
- Subject name, score, max score, term, year
- Multiple entries per subject build a trend over time
- Phase 1.5: upload a report card (PDF/image) and OCR auto-extracts the data

### 4. Activities & Interests
Parents log extracurricular activities:
- Category: sport, creative arts, coding/tech, music, academic club, volunteering, other
- Activity name, years active, proficiency level, whether currently active

### 5. AI Skill Assessment
The centrepiece feature. Once records and/or activities are entered:
- Parent triggers "Generate Assessment" from the child's profile
- Backend normalises all data into a structured JSON profile
- Sends to Claude API with a structured prompt
- Returns and stores a full assessment containing:
  - **Skill Snapshot** — 8 dimensions rated 1–10: Analytical Thinking, Creative Thinking, Communication, Leadership, Technical Aptitude, Persistence, Social Intelligence, Physical/Kinesthetic
  - **Top 3 Strengths** — each with specific evidence from the data
  - **Top 3 Improvement Areas** — each with an observation and a concrete, actionable next step
  - **Career Aptitude Tags** — 3–5 broad domains (e.g. Technology, Creative Arts, Leadership)
  - **6-Month Focus** — one clear priority recommendation for the next 6 months
- Assessment is stored; parents can re-generate after adding new data

### 6. Assessment Dashboard
Visual display of the latest assessment:
- Skill bars for all 8 dimensions
- Strength cards with evidence
- Improvement cards with actions
- Career aptitude tag chips
- 6-month focus highlight
- Date of last assessment

### 7. Assessment History
- List of all past assessments for a child
- Shows when each was generated and the career tags at that time
- Lets parents see how the skill profile has changed over terms

---

## Phase 1.5 Features (after MVP validation)

### Document Upload + OCR
- Parent uploads report card as PDF or image
- AWS Textract or Google Document AI extracts subject names and scores
- Extracted data shown to parent for review/correction before saving
- On confirmation, populates academic_records automatically

### Push Notifications
- "Your child's assessment is ready" after AI processing completes
- Reminder to add new term results at the end of each school term

### Trend Charts
- Line chart per subject showing score progression across years/terms
- Skill dimension radar chart comparing current vs previous assessment

---

## Phase 2 Features — Social & Community

### Achievement Feed
- Parents post their child's achievements (academic, extracurricular, milestones)
- Post types: achievement, milestone, general update
- Visibility controls: public, followers only, private
- Like / celebrate / insightful reactions
- Comments

### Connections
- Parents can follow or connect with other parents
- Feed shows posts from connections
- Discover feed shows public posts from all users

### Expert Sessions
- Professionals who have reached senior levels in their careers share their journey
- Session types: recorded video (launch first), live Q&A (later)
- Browsable by career domain and tags
- Parents and older kids can register and watch
- Short-form "lessons learned" format — practical, not motivational fluff

### Profiles
- Parent public profile with their children's achievements (if set to public)
- Expert profile with bio, career, and session history

---

## Phase 3 Features — Career Roadmaps

### Career Path Builder
- Based on the child's assessment tags, show relevant career paths
- Each path has: typical timeline, key milestones by age, required skills, subjects that matter most
- Personalised gap analysis: "your child is strong in X but needs to build Y for this path"

### Milestone Tracker
- Parents mark off milestones as the child achieves them
- System suggests next milestones based on age and grade
- Examples: "Get into a coding club by Grade 8", "Take advanced maths by Grade 10"

---

## What We Are NOT Building (yet)

- A tutoring or lesson platform — we point to actions, we don't deliver them
- A direct child-facing app — Phase 1 is parent-only; child view comes later
- Automated school integrations — manual entry first, OCR second, API integrations much later
- Live video infrastructure — expert sessions start as recorded uploads
- A jobs board or internship matcher — that's a different product

---

## Key Design Principles

1. **Specificity over generality** — every AI recommendation must reference the child's actual data. "Improve science" is useless. "Science scores dropped 12 points over 2 terms — focus on Physics fundamentals with 2 practice problems per week" is useful.

2. **Parent trust first** — parents input sensitive data about their kids. Privacy, data ownership, and clear explanations of what the AI does are non-negotiable.

3. **The child must not feel judged** — assessment language should be encouraging and growth-oriented. Frame weaknesses as opportunities, not deficits.

4. **Don't overwhelm** — one key action at a time. The 6-month focus exists precisely so parents aren't paralysed by a list of 20 things to fix.

5. **Prove value before adding complexity** — the LinkedIn layer only gets built after the assessment engine demonstrably helps parents.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript (Vite) |
| Backend | Node.js + Express |
| Database | PostgreSQL via Supabase |
| Auth | Custom JWT (bcrypt + jsonwebtoken) |
| File Storage | Supabase Storage |
| AI | Claude API (claude-sonnet-4-6) |
| Hosting (dev) | localhost |
| Hosting (prod) | Railway / Render → AWS later |

---

## Current State (April 2026)

**Done:**
- Project scaffolded (React frontend + Express backend)
- Supabase project connected
- Auth endpoints (register, login)
- Child profile + academic record + activity endpoints
- AI assessment endpoint (generates + stores via Claude API)
- All frontend screens: Login, Register, Dashboard, Add Child, Child Profile, Assessment view
- Protected routing

**Immediate next steps:**
1. Create the database tables in Supabase (SQL schema below)
2. Add `ANTHROPIC_API_KEY` and `JWT_SECRET` to `.env`
3. Delete `routes/.env` (old credentials file)
4. Run the app end-to-end and test the full assessment flow

---

## Database Schema (run in Supabase SQL editor)

```sql
create table users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text not null,
  name text not null,
  avatar_url text,
  subscription_tier text default 'free',
  created_at timestamptz default now()
);

create table children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references users(id) on delete cascade,
  name text not null,
  dob date not null,
  grade text not null,
  school_name text,
  school_type text,
  country text,
  created_at timestamptz default now()
);

create table academic_records (
  id uuid primary key default gen_random_uuid(),
  child_id uuid references children(id) on delete cascade,
  subject text not null,
  score numeric not null,
  max_score numeric default 100,
  grade_period text,
  term text,
  year integer not null,
  record_type text default 'exam',
  source text default 'manual',
  raw_file_url text,
  created_at timestamptz default now()
);

create table activities (
  id uuid primary key default gen_random_uuid(),
  child_id uuid references children(id) on delete cascade,
  category text not null,
  name text not null,
  proficiency_level text,
  years_active integer,
  is_current boolean default true,
  created_at timestamptz default now()
);

create table ai_assessments (
  id uuid primary key default gen_random_uuid(),
  child_id uuid references children(id) on delete cascade,
  version integer default 1,
  generated_at timestamptz default now(),
  skill_snapshot jsonb,
  strengths jsonb,
  weaknesses jsonb,
  recommendations jsonb,
  career_aptitude_tags text[],
  model_used text,
  prompt_version text
);

-- Phase 2 tables (create now, use later)

create table posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references users(id) on delete cascade,
  child_id uuid references children(id) on delete set null,
  content text,
  media_urls text[],
  post_type text default 'general',
  visibility text default 'public',
  created_at timestamptz default now()
);

create table connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid references users(id) on delete cascade,
  addressee_id uuid references users(id) on delete cascade,
  status text default 'pending',
  created_at timestamptz default now()
);

create table expert_sessions (
  id uuid primary key default gen_random_uuid(),
  expert_id uuid references users(id) on delete cascade,
  title text not null,
  description text,
  session_type text default 'recorded',
  scheduled_at timestamptz,
  video_url text,
  duration_mins integer,
  career_domain text,
  tags text[],
  created_at timestamptz default now()
);

create table session_registrations (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references expert_sessions(id) on delete cascade,
  parent_id uuid references users(id) on delete cascade,
  child_id uuid references children(id) on delete set null,
  registered_at timestamptz default now(),
  attended boolean default false
);
```
