# Careered.in — Database Schema

**Database:** PostgreSQL via Supabase
**Convention:** All primary keys are UUIDs. All timestamps are `timestamptz` (UTC). Soft delete via `deleted_at` will be added in Phase 1.5.

---

## Table Index

| Table | Phase | Purpose |
|---|---|---|
| `users` | 1 | Parent accounts — identity and auth |
| `children` | 1 | Child profiles owned by a parent |
| `academic_records` | 1 | Subject scores per term/year per child |
| `activities` | 1 | Extracurriculars, hobbies, interests |
| `achievements` | 1 | Awards, competitions, certificates |
| `ai_assessments` | 1 | AI-generated skill snapshots and recommendations |
| `posts` | 2 | Parent achievement feed posts |
| `connections` | 2 | Follow/connect between parent accounts |
| `expert_sessions` | 2 | Recorded/live expert career sessions |
| `session_registrations` | 2 | Which parents registered for which session |
| `reactions` | 2 | Likes/reactions on posts |
| `comments` | 2 | Comments on posts |

---

## Phase 1 Tables

---

### `users`
Parent accounts. One parent can have many children.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK, default `gen_random_uuid()` | |
| `email` | text | unique, not null | Login identifier |
| `password_hash` | text | not null | bcrypt hash, never returned to client |
| `name` | text | not null | Display name |
| `avatar_url` | text | nullable | Profile photo in Supabase Storage |
| `subscription_tier` | text | default `'free'` | `free` \| `pro` — for future monetisation |
| `email_verified` | boolean | default `false` | Set true after email confirmation |
| `created_at` | timestamptz | default `now()` | |

**Relationships**
- `users` → `children` (one-to-many via `children.parent_id`)
- `users` → `posts` (one-to-many, Phase 2)
- `users` → `connections` (many-to-many with self, Phase 2)

**SQL**
```sql
create table users (
  id               uuid        primary key default gen_random_uuid(),
  email            text        unique not null,
  password_hash    text        not null,
  name             text        not null,
  avatar_url       text,
  subscription_tier text       default 'free',
  email_verified   boolean     default false,
  created_at       timestamptz default now()
);
```

---

### `children`
A child profile owned by one parent. All other Phase 1 tables hang off this via `child_id`.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | |
| `parent_id` | uuid | FK → `users.id`, cascade delete | |
| `name` | text | not null | Child's full name |
| `dob` | date | not null | Used to calculate age dynamically |
| `grade` | text | not null | e.g. `Grade 9`, `Year 10` |
| `gender` | text | nullable | `Boy` \| `Girl` \| `Prefer not to say` |
| `school_name` | text | nullable | |
| `school_type` | text | nullable | `public` \| `private` \| `international` \| `homeschool` |
| `country` | text | nullable | |
| `created_at` | timestamptz | default `now()` | |

**Relationships**
- `children.parent_id` → `users.id`
- `children` → `academic_records` (one-to-many)
- `children` → `activities` (one-to-many)
- `children` → `achievements` (one-to-many)
- `children` → `ai_assessments` (one-to-many, ordered by `generated_at`)

**SQL**
```sql
create table children (
  id          uuid        primary key default gen_random_uuid(),
  parent_id   uuid        references users(id) on delete cascade,
  name        text        not null,
  dob         date        not null,
  grade       text        not null,
  gender      text,
  school_name text,
  school_type text,
  country     text,
  created_at  timestamptz default now()
);
```

---

### `academic_records`
One row per subject per term per year. Multiple rows per child build trend data over time, which the AI uses to detect improvement or decline.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | |
| `child_id` | uuid | FK → `children.id`, cascade delete | |
| `subject` | text | not null | e.g. `Mathematics`, `English` |
| `score` | numeric | not null | Raw score achieved |
| `max_score` | numeric | default `100` | What the score is out of |
| `grade_period` | text | nullable | e.g. `Mid-term`, `Final` |
| `term` | text | nullable | e.g. `Term 1`, `Semester 2` |
| `year` | integer | not null | Academic year e.g. `2024` |
| `record_type` | text | default `'exam'` | `exam` \| `assignment` \| `report_card` |
| `source` | text | default `'manual'` | `manual` \| `ocr` — how data was entered |
| `raw_file_url` | text | nullable | S3/Supabase Storage URL if uploaded via OCR |
| `created_at` | timestamptz | default `now()` | |

**Why multiple records per subject?**
The AI normalises all records per subject into a percentage and calculates a trend direction (`improving` / `declining` / `stable`). The more records, the more accurate the assessment.

**SQL**
```sql
create table academic_records (
  id           uuid        primary key default gen_random_uuid(),
  child_id     uuid        references children(id) on delete cascade,
  subject      text        not null,
  score        numeric     not null,
  max_score    numeric     default 100,
  grade_period text,
  term         text,
  year         integer     not null,
  record_type  text        default 'exam',
  source       text        default 'manual',
  raw_file_url text,
  created_at   timestamptz default now()
);

create index on academic_records(child_id, year);
```

---

### `activities`
Extracurricular activities, hobbies, and interests. Categories are flexible — `hobby` is used for free-text interests added during onboarding.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | |
| `child_id` | uuid | FK → `children.id`, cascade delete | |
| `category` | text | not null | `sport` \| `creative` \| `coding` \| `music` \| `academic` \| `volunteer` \| `hobby` \| `other` |
| `name` | text | not null | e.g. `Basketball`, `Sketching` |
| `proficiency_level` | text | nullable | `beginner` \| `intermediate` \| `advanced` |
| `years_active` | integer | nullable | How long they've done this |
| `is_current` | boolean | default `true` | Still actively doing it |
| `created_at` | timestamptz | default `now()` | |

**SQL**
```sql
create table activities (
  id                uuid        primary key default gen_random_uuid(),
  child_id          uuid        references children(id) on delete cascade,
  category          text        not null,
  name              text        not null,
  proficiency_level text,
  years_active      integer,
  is_current        boolean     default true,
  created_at        timestamptz default now()
);
```

---

### `achievements`
Notable accomplishments outside of regular grades. Fed into the AI assessment alongside academic records to surface leadership, creative, and domain-specific strengths.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | |
| `child_id` | uuid | FK → `children.id`, cascade delete | |
| `title` | text | not null | e.g. `District chess champion` |
| `year` | integer | nullable | Year of achievement |
| `category` | text | default `'other'` | `academic` \| `sport` \| `creative` \| `leadership` \| `other` |
| `description` | text | nullable | Optional extra detail |
| `created_at` | timestamptz | default `now()` | |

**SQL**
```sql
create table achievements (
  id          uuid        primary key default gen_random_uuid(),
  child_id    uuid        references children(id) on delete cascade,
  title       text        not null,
  year        integer,
  category    text        default 'other',
  description text,
  created_at  timestamptz default now()
);
```

---

### `ai_assessments`
One row per assessment run. Multiple assessments exist per child — ordered by `generated_at` to show progression over time.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | |
| `child_id` | uuid | FK → `children.id`, cascade delete | |
| `version` | integer | default `1` | Assessment schema version — allows prompt changes |
| `generated_at` | timestamptz | default `now()` | When this was generated |
| `skill_snapshot` | jsonb | | 8 skill dimensions rated 1–10 |
| `strengths` | jsonb | | Array of `{ skill, evidence }` |
| `weaknesses` | jsonb | | Array of `{ area, observation, action }` |
| `recommendations` | jsonb | | Array including `six_month_focus` |
| `career_aptitude_tags` | text[] | | e.g. `['Technology', 'Creative Arts']` |
| `model_used` | text | | e.g. `claude-sonnet-4-6` |
| `prompt_version` | text | | e.g. `1.0` — for prompt A/B tracking |

**`skill_snapshot` shape**
```json
{
  "analytical_thinking": 7,
  "creative_thinking": 8,
  "communication": 6,
  "leadership": 5,
  "technical_aptitude": 9,
  "persistence": 7,
  "social_intelligence": 6,
  "physical_kinesthetic": 4
}
```

**SQL**
```sql
create table ai_assessments (
  id                  uuid        primary key default gen_random_uuid(),
  child_id            uuid        references children(id) on delete cascade,
  version             integer     default 1,
  generated_at        timestamptz default now(),
  skill_snapshot      jsonb,
  strengths           jsonb,
  weaknesses          jsonb,
  recommendations     jsonb,
  career_aptitude_tags text[],
  model_used          text,
  prompt_version      text
);

create index on ai_assessments(child_id, generated_at desc);
```

---

## Phase 2 Tables

These tables should be **created now** (empty) so schema migrations aren't needed when Phase 2 is built. RLS policies must be added before any data is written.

---

### `posts`
Achievement/update posts from parents. Think LinkedIn posts but scoped to a child's journey.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `author_id` | uuid | FK → `users.id` |
| `child_id` | uuid | FK → `children.id`, nullable (post may not be about a child) |
| `content` | text | Post body |
| `media_urls` | text[] | Array of image/video URLs |
| `post_type` | text | `achievement` \| `milestone` \| `general` |
| `visibility` | text | `public` \| `followers` \| `private` |
| `created_at` | timestamptz | |

---

### `connections`
Follow/connect graph between parent accounts.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `requester_id` | uuid | FK → `users.id` — who sent the request |
| `addressee_id` | uuid | FK → `users.id` — who received it |
| `status` | text | `pending` \| `accepted` \| `blocked` |
| `created_at` | timestamptz | |

---

### `expert_sessions`
Career professional sessions — recorded first, live later.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `expert_id` | uuid | FK → `users.id` — the expert's account |
| `title` | text | Session title |
| `description` | text | |
| `session_type` | text | `recorded` \| `live` |
| `scheduled_at` | timestamptz | For live sessions |
| `video_url` | text | For recorded sessions |
| `duration_mins` | integer | |
| `career_domain` | text | e.g. `Technology`, `Medicine` |
| `tags` | text[] | Searchable tags |
| `created_at` | timestamptz | |

---

### `session_registrations`
Tracks who signed up to or watched a session.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `session_id` | uuid | FK → `expert_sessions.id` |
| `parent_id` | uuid | FK → `users.id` |
| `child_id` | uuid | FK → `children.id`, nullable |
| `registered_at` | timestamptz | |
| `attended` | boolean | default `false` |

---

### `reactions`
Emoji-style reactions on posts.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `post_id` | uuid | FK → `posts.id` |
| `user_id` | uuid | FK → `users.id` |
| `type` | text | `like` \| `celebrate` \| `insightful` |

---

### `comments`
Comments on posts.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `post_id` | uuid | FK → `posts.id` |
| `author_id` | uuid | FK → `users.id` |
| `content` | text | |
| `created_at` | timestamptz | |

---

## Relationship Map

```
users
 ├── children (parent_id)
 │    ├── academic_records (child_id)
 │    ├── activities (child_id)
 │    ├── achievements (child_id)
 │    ├── ai_assessments (child_id)
 │    └── posts.child_id (optional tag)
 ├── posts (author_id)
 │    ├── reactions (post_id)
 │    └── comments (post_id)
 ├── connections (requester_id / addressee_id — self join)
 ├── expert_sessions (expert_id)
 └── session_registrations (parent_id)
```

---

## Pending Migrations

These need to be run in Supabase before going live:

```sql
-- Already created in Phase 1 base schema
-- Run these if not done yet:

alter table children add column if not exists gender text;

create table if not exists achievements (
  id          uuid        primary key default gen_random_uuid(),
  child_id    uuid        references children(id) on delete cascade,
  title       text        not null,
  year        integer,
  category    text        default 'other',
  description text,
  created_at  timestamptz default now()
);

-- Phase 2 (run now, use later)
create table if not exists posts (
  id          uuid        primary key default gen_random_uuid(),
  author_id   uuid        references users(id) on delete cascade,
  child_id    uuid        references children(id) on delete set null,
  content     text,
  media_urls  text[],
  post_type   text        default 'general',
  visibility  text        default 'public',
  created_at  timestamptz default now()
);

create table if not exists connections (
  id           uuid        primary key default gen_random_uuid(),
  requester_id uuid        references users(id) on delete cascade,
  addressee_id uuid        references users(id) on delete cascade,
  status       text        default 'pending',
  created_at   timestamptz default now()
);

create table if not exists expert_sessions (
  id            uuid        primary key default gen_random_uuid(),
  expert_id     uuid        references users(id) on delete cascade,
  title         text        not null,
  description   text,
  session_type  text        default 'recorded',
  scheduled_at  timestamptz,
  video_url     text,
  duration_mins integer,
  career_domain text,
  tags          text[],
  created_at    timestamptz default now()
);

create table if not exists session_registrations (
  id           uuid        primary key default gen_random_uuid(),
  session_id   uuid        references expert_sessions(id) on delete cascade,
  parent_id    uuid        references users(id) on delete cascade,
  child_id     uuid        references children(id) on delete set null,
  registered_at timestamptz default now(),
  attended     boolean     default false
);

create table if not exists reactions (
  id       uuid primary key default gen_random_uuid(),
  post_id  uuid references posts(id) on delete cascade,
  user_id  uuid references users(id) on delete cascade,
  type     text,
  unique(post_id, user_id)
);

create table if not exists comments (
  id         uuid        primary key default gen_random_uuid(),
  post_id    uuid        references posts(id) on delete cascade,
  author_id  uuid        references users(id) on delete cascade,
  content    text,
  created_at timestamptz default now()
);

-- Indexes
create index if not exists idx_academic_records_child_year on academic_records(child_id, year);
create index if not exists idx_ai_assessments_child_date   on ai_assessments(child_id, generated_at desc);
create index if not exists idx_posts_author                on posts(author_id, created_at desc);
create index if not exists idx_connections_requester       on connections(requester_id);
create index if not exists idx_connections_addressee       on connections(addressee_id);
```

---

## RLS Policies (run before going live)

```sql
-- Enable RLS on all tables
alter table users               enable row level security;
alter table children            enable row level security;
alter table academic_records    enable row level security;
alter table activities          enable row level security;
alter table achievements        enable row level security;
alter table ai_assessments      enable row level security;

-- Users can only see/edit their own account
create policy "users_own" on users
  for all using (id = auth.uid());

-- Parents can only access their own children
create policy "children_own" on children
  for all using (parent_id = auth.uid());

-- Records belong to parent's children only
create policy "records_own" on academic_records
  for all using (
    child_id in (select id from children where parent_id = auth.uid())
  );

create policy "activities_own" on activities
  for all using (
    child_id in (select id from children where parent_id = auth.uid())
  );

create policy "achievements_own" on achievements
  for all using (
    child_id in (select id from children where parent_id = auth.uid())
  );

create policy "assessments_own" on ai_assessments
  for all using (
    child_id in (select id from children where parent_id = auth.uid())
  );
```
