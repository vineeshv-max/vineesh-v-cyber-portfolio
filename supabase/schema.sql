-- =============================================================================
-- VINEESH V Portfolio — Supabase Postgres Schema & Storage Policies
-- Run this in Supabase SQL Editor when deploying to Vercel with Supabase.
-- =============================================================================

-- 1. Primary atomic state document used by lib/db.ts for instant sync
create table if not exists public.portfolio_state (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_state enable row level security;

-- Public read access for published portfolio data (sensitive messages filtered in API)
create policy "Deny direct anon writes to portfolio_state"
  on public.portfolio_state
  for all
  using (false)
  with check (false);

-- 2. Normalized relational tables (for future analytics / external queries)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  professional_title text not null,
  headline text not null,
  short_intro text,
  about_me text,
  email text not null,
  phone text,
  location text,
  hero_photo_url text,
  about_photo_url text,
  social_links jsonb default '{}'::jsonb,
  languages text[] default '{}',
  updated_at timestamptz default now()
);

create table if not exists public.skills (
  id text primary key,
  name text not null,
  category text not null,
  description text,
  proficiency_level text,
  source text,
  sort_order int default 0
);

create table if not exists public.education (
  id text primary key,
  institution text not null,
  degree text not null,
  duration text not null,
  location text,
  description text,
  skills text[] default '{}',
  supporting_doc_url text,
  logo_url text,
  sort_order int default 0
);

create table if not exists public.experiences (
  id text primary key,
  organization text not null,
  role text not null,
  duration text not null,
  status text not null check (status in ('completed', 'upcoming', 'ongoing')),
  description text not null,
  skills text[] default '{}',
  supporting_doc_url text,
  logo_url text,
  sort_order int default 0
);

create table if not exists public.projects (
  id text primary key,
  slug text unique not null,
  name text not null,
  short_description text not null,
  detailed_description text not null,
  thumbnail_url text,
  tech_stack text[] default '{}',
  github_url text,
  live_url text,
  status text default 'Completed',
  featured boolean default false,
  highlights text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.certificates (
  id text primary key,
  title text not null,
  recipient_name text not null,
  issuing_organization text not null,
  issue_date text not null,
  year int not null,
  category text not null,
  certificate_type text not null,
  credential_id text,
  verification_url text,
  skills text[] default '{}',
  file_url text not null,
  file_mime_type text not null,
  original_file_name text not null,
  score_or_details text,
  needs_review boolean default false,
  review_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.achievements (
  id text primary key,
  title text not null,
  issuer text,
  date text,
  description text not null,
  category text,
  supporting_doc_url text,
  created_at timestamptz default now()
);

create table if not exists public.resume_files (
  id text primary key,
  file_name text not null,
  original_file_name text not null,
  file_url text not null,
  file_size bigint not null,
  is_active boolean default false,
  extracted_summary text,
  uploaded_at timestamptz default now()
);

create table if not exists public.contact_messages (
  id text primary key,
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  read boolean default false,
  created_at timestamptz default now()
);

-- Enable RLS on every relational table
alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.education enable row level security;
alter table public.experiences enable row level security;
alter table public.projects enable row level security;
alter table public.certificates enable row level security;
alter table public.achievements enable row level security;
alter table public.resume_files enable row level security;
alter table public.contact_messages enable row level security;

-- Public read policies for non-sensitive tables
create policy "Public read profiles" on public.profiles for select using (true);
create policy "Public read skills" on public.skills for select using (true);
create policy "Public read education" on public.education for select using (true);
create policy "Public read experiences" on public.experiences for select using (true);
create policy "Public read projects" on public.projects for select using (true);
create policy "Public read certificates" on public.certificates for select using (true);
create policy "Public read achievements" on public.achievements for select using (true);
create policy "Public read active resume" on public.resume_files for select using (is_active = true);

-- Contact messages: allow public insert only, reads/deletes strictly via service role
create policy "Allow public contact message submission"
  on public.contact_messages for insert with check (true);

-- 3. Storage bucket setup for permanent certificate, resume & photo storage
insert into storage.buckets (id, name, public)
values ('portfolio-vault', 'portfolio-vault', true)
on conflict (id) do nothing;

create policy "Public read portfolio vault assets"
  on storage.objects for select
  using (bucket_id = 'portfolio-vault');
