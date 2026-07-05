-- ============================================================================
-- Annual Beer Pong Tournament Hub & Archive — initial schema
--
-- Admin model: there is no public sign-up route in the app, so any row in
-- auth.users was created manually by an organizer (Supabase dashboard or
-- `supabase auth admin`). RLS therefore treats "authenticated" == "admin".
-- Everyone (anon + authenticated) can read; only authenticated can write,
-- except `photos`, which is written exclusively via a service-role Server
-- Action after PIN validation (see /upload).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.tournaments (
  id uuid primary key default gen_random_uuid(),
  year int not null unique,
  name text not null,
  status text not null default 'upcoming'
    check (status in ('upcoming', 'group_stage', 'knockout', 'completed')),
  event_pin char(4) not null,
  -- Countdown timer target for the Home page hero section.
  event_date timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  name text not null,
  player1_id uuid references public.players(id) on delete set null,
  player2_id uuid references public.players(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  name text not null
);

create table if not exists public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  wins int not null default 0,
  losses int not null default 0,
  cup_differential int not null default 0,
  unique (group_id, team_id)
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  stage text not null
    check (stage in ('group', 'quarterfinal', 'semifinal', 'final')),
  -- Ordering within a stage/bracket column; nullable for group-stage matches.
  sort_order int,
  team1_id uuid references public.teams(id) on delete set null,
  team2_id uuid references public.teams(id) on delete set null,
  team1_score int,
  team2_score int,
  winner_id uuid references public.teams(id) on delete set null,
  next_match_id uuid references public.matches(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  storage_path text not null,
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  uploaded_by_name text,
  caption text,
  created_at timestamptz not null default now()
);

create index if not exists teams_tournament_id_idx on public.teams(tournament_id);
create index if not exists groups_tournament_id_idx on public.groups(tournament_id);
create index if not exists group_members_group_id_idx on public.group_members(group_id);
create index if not exists matches_tournament_id_idx on public.matches(tournament_id);
create index if not exists matches_next_match_id_idx on public.matches(next_match_id);
create index if not exists photos_tournament_id_idx on public.photos(tournament_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.tournaments enable row level security;
alter table public.players enable row level security;
alter table public.teams enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.matches enable row level security;
alter table public.photos enable row level security;

-- Public read access everywhere (this is a public tournament site).
create policy "public read tournaments" on public.tournaments for select using (true);
create policy "public read players" on public.players for select using (true);
create policy "public read teams" on public.teams for select using (true);
create policy "public read groups" on public.groups for select using (true);
create policy "public read group_members" on public.group_members for select using (true);
create policy "public read matches" on public.matches for select using (true);
create policy "public read photos" on public.photos for select using (true);

-- Admin (any authenticated user) write access.
create policy "admin write tournaments" on public.tournaments
  for all to authenticated using (true) with check (true);
create policy "admin write players" on public.players
  for all to authenticated using (true) with check (true);
create policy "admin write teams" on public.teams
  for all to authenticated using (true) with check (true);
create policy "admin write groups" on public.groups
  for all to authenticated using (true) with check (true);
create policy "admin write group_members" on public.group_members
  for all to authenticated using (true) with check (true);
create policy "admin write matches" on public.matches
  for all to authenticated using (true) with check (true);

-- Photos: no anon/authenticated INSERT policy — inserts happen exclusively
-- through the PIN-gated Server Action using the service-role client, which
-- bypasses RLS entirely. Admins may still delete/moderate photos.
create policy "admin delete photos" on public.photos
  for delete to authenticated using (true);
create policy "admin update photos" on public.photos
  for update to authenticated using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Storage: photo/video bucket for event uploads
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('tournament-photos', 'tournament-photos', true)
on conflict (id) do nothing;

create policy "public read tournament-photos" on storage.objects
  for select using (bucket_id = 'tournament-photos');

-- No anon/authenticated insert policy: uploads happen only via the
-- service-role client in the /upload Server Action after PIN validation.
create policy "admin manage tournament-photos" on storage.objects
  for all to authenticated
  using (bucket_id = 'tournament-photos')
  with check (bucket_id = 'tournament-photos');

-- ---------------------------------------------------------------------------
-- Realtime: the live /tournament page subscribes to score/standings changes.
-- ---------------------------------------------------------------------------

alter publication supabase_realtime add table public.matches;
alter publication supabase_realtime add table public.group_members;
