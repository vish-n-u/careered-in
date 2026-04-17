-- ============================================================
--  Careered.in — Phase 1 Schema
--  Run this in: Supabase Dashboard → SQL Editor
--
--  Order matters — tables are created in FK dependency order:
--  users → children → academic_records
--                   → activities
--                   → achievements
--                   → ai_assessments
-- ============================================================


-- ── 0. Clean slate (drop in reverse dependency order) ────────

drop table if exists ai_assessments    cascade;
drop table if exists achievements      cascade;
drop table if exists activities        cascade;
drop table if exists academic_records  cascade;
drop table if exists children          cascade;
drop table if exists users             cascade;


-- ── 1. users ─────────────────────────────────────────────────
--  Parent accounts. Root of the entire data model.
--  We use our own users table with custom JWT auth (not Supabase Auth).

create table users (
  id                uuid        primary key default gen_random_uuid(),
  email             text        not null unique,
  password_hash     text        not null,
  name              text        not null,
  avatar_url        text,
  subscription_tier text        not null default 'free',
  email_verified    boolean     not null default false,
  created_at        timestamptz not null default now(),

  constraint users_subscription_tier_check
    check (subscription_tier in ('free', 'pro'))
);

comment on table  users                    is 'Parent accounts — root of the data model';
comment on column users.password_hash      is 'bcrypt hash — never returned to client';
comment on column users.subscription_tier  is 'free | pro — for future monetisation';
comment on column users.email_verified     is 'Set true after email confirmation flow';


-- ── 2. children ──────────────────────────────────────────────
--  Child profiles owned by a parent.
--  All other Phase 1 tables hang off this via child_id.

create table children (
  id          uuid        primary key default gen_random_uuid(),
  parent_id   uuid        not null references users(id) on delete cascade,
  name        text        not null,
  dob         date        not null,
  grade       text        not null,
  gender      text,
  school_name text,
  school_type text,
  country     text,
  created_at  timestamptz not null default now(),

  constraint children_school_type_check
    check (school_type in ('public', 'private', 'international', 'homeschool') or school_type is null),

  constraint children_gender_check
    check (gender in ('Boy', 'Girl', 'Prefer not to say') or gender is null)
);

comment on table  children             is 'Child profiles owned by a parent';
comment on column children.dob         is 'Date of birth — age is computed dynamically from this';
comment on column children.grade       is 'e.g. Grade 9 | Year 10';
comment on column children.school_type is 'public | private | international | homeschool';

create index idx_children_parent on children(parent_id);


-- ── 3. academic_records ──────────────────────────────────────
--  One row per subject per term per year.
--  Multiple rows per subject build trend data the AI uses to
--  detect improvement or decline over time.

create table academic_records (
  id           uuid        primary key default gen_random_uuid(),
  child_id     uuid        not null references children(id) on delete cascade,
  subject      text        not null,
  score        numeric     not null check (score >= 0),
  max_score    numeric     not null default 100 check (max_score > 0),
  grade_period text,
  term         text,
  year         integer     not null check (year >= 2000 and year <= 2100),
  record_type  text        not null default 'exam',
  source       text        not null default 'manual',
  raw_file_url text,
  created_at   timestamptz not null default now(),

  constraint academic_records_score_valid
    check (score <= max_score),

  constraint academic_records_record_type_check
    check (record_type in ('exam', 'assignment', 'report_card', 'test')),

  constraint academic_records_source_check
    check (source in ('manual', 'ocr'))
);

comment on table  academic_records              is 'Subject scores per term/year — multiple rows build trend data';
comment on column academic_records.score        is 'Raw score achieved (must be <= max_score)';
comment on column academic_records.max_score    is 'What the score is out of — default 100';
comment on column academic_records.grade_period is 'e.g. Mid-term, Final';
comment on column academic_records.term         is 'e.g. Term 1, Semester 2';
comment on column academic_records.source       is 'manual = typed by parent | ocr = extracted from uploaded file';
comment on column academic_records.raw_file_url is 'Supabase Storage URL if uploaded via OCR';

create index idx_academic_records_child_year on academic_records(child_id, year);


-- ── 4. activities ─────────────────────────────────────────────
--  Extracurriculars, hobbies, and interests.
--  Category "hobby" is used for free-text interests added during onboarding.

create table activities (
  id                uuid        primary key default gen_random_uuid(),
  child_id          uuid        not null references children(id) on delete cascade,
  category          text        not null,
  name              text        not null,
  proficiency_level text,
  years_active      integer     check (years_active >= 0),
  is_current        boolean     not null default true,
  created_at        timestamptz not null default now(),

  constraint activities_category_check
    check (category in ('sport', 'creative', 'coding', 'music', 'academic', 'volunteer', 'hobby', 'other')),

  constraint activities_proficiency_check
    check (proficiency_level in ('beginner', 'intermediate', 'advanced') or proficiency_level is null)
);

comment on table  activities                   is 'Extracurriculars, hobbies and interests per child';
comment on column activities.category          is 'sport | creative | coding | music | academic | volunteer | hobby | other';
comment on column activities.proficiency_level is 'beginner | intermediate | advanced';
comment on column activities.is_current        is 'Still actively doing this activity';

create index idx_activities_child on activities(child_id);


-- ── 5. achievements ──────────────────────────────────────────
--  Notable accomplishments outside regular grades.
--  Fed into the AI alongside grades to surface hidden strengths
--  (leadership, creative, domain-specific).

create table achievements (
  id          uuid        primary key default gen_random_uuid(),
  child_id    uuid        not null references children(id) on delete cascade,
  title       text        not null,
  year        integer     check (year >= 2000 and year <= 2100),
  category    text        not null default 'other',
  description text,
  created_at  timestamptz not null default now(),

  constraint achievements_category_check
    check (category in ('academic', 'sport', 'creative', 'leadership', 'other'))
);

comment on table  achievements             is 'Awards, competitions, certificates — fed into AI assessment';
comment on column achievements.title       is 'e.g. District chess champion, Science fair winner';
comment on column achievements.category   is 'academic | sport | creative | leadership | other';

create index idx_achievements_child on achievements(child_id);


-- ── 6. ai_assessments ────────────────────────────────────────
--  One row per AI assessment run.
--  Multiple rows per child — ordered by generated_at — allow
--  progress tracking over time and comparison between assessments.

create table ai_assessments (
  id                   uuid        primary key default gen_random_uuid(),
  child_id             uuid        not null references children(id) on delete cascade,
  version              integer     not null default 1,
  generated_at         timestamptz not null default now(),

  -- Structured JSON output from Claude
  skill_snapshot       jsonb,   -- { analytical_thinking: 7, creative_thinking: 8, ... }
  strengths            jsonb,   -- [{ skill: '...', evidence: '...' }, ...]
  weaknesses           jsonb,   -- [{ area: '...', observation: '...', action: '...' }, ...]
  recommendations      jsonb,   -- [{ six_month_focus: '...' }]
  career_aptitude_tags text[],  -- ['Technology', 'Creative Arts']

  -- Audit fields for prompt versioning & model tracking
  model_used           text,
  prompt_version       text
);

comment on table  ai_assessments                   is 'AI-generated skill snapshots — one row per run, multiple per child for progress tracking';
comment on column ai_assessments.version           is 'Assessment schema version — increment when output shape changes';
comment on column ai_assessments.skill_snapshot    is 'JSONB: 8 skill dimensions each rated 1–10';
comment on column ai_assessments.strengths         is 'JSONB array: [{ skill, evidence }]';
comment on column ai_assessments.weaknesses        is 'JSONB array: [{ area, observation, action }]';
comment on column ai_assessments.recommendations   is 'JSONB array: includes six_month_focus';
comment on column ai_assessments.career_aptitude_tags is 'Text array of broad career domain tags';
comment on column ai_assessments.model_used        is 'e.g. claude-sonnet-4-6';
comment on column ai_assessments.prompt_version    is 'e.g. 1.0 — for A/B prompt tracking';

create index idx_ai_assessments_child_date on ai_assessments(child_id, generated_at desc);


-- ── 7. Verify ────────────────────────────────────────────────
--  Run this select to confirm all 6 tables were created cleanly.

select
  table_name,
  (select count(*) from information_schema.columns c
   where c.table_name = t.table_name and c.table_schema = 'public') as column_count
from information_schema.tables t
where table_schema = 'public'
  and table_name in ('users','children','academic_records','activities','achievements','ai_assessments')
order by table_name;
