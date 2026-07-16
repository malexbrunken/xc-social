-- XC Social MVP schema
create extension if not exists "pgcrypto";

create type public.user_role as enum ('athlete', 'coach', 'parent', 'school_admin');
create type public.team_level as enum ('middle_school', 'high_school', 'college', 'club');
create type public.membership_status as enum ('pending', 'approved', 'rejected');
create type public.membership_role as enum ('athlete', 'coach', 'parent', 'admin');
create type public.event_type as enum ('practice', 'race', 'meeting', 'other');
create type public.attendance_status as enum ('going', 'maybe', 'not_going');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  username text unique,
  role public.user_role not null default 'athlete',
  bio text not null default '',
  school text not null default '',
  graduation_year integer check (graduation_year between 2020 and 2040),
  avatar_url text,
  recruiting_visible boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  school_name text not null,
  level public.team_level not null,
  description text not null default '',
  location text not null default '',
  owner_id uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now()
);

create table public.team_memberships (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.membership_role not null,
  status public.membership_status not null default 'pending',
  created_at timestamptz not null default now(),
  unique(team_id, user_id)
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  team_id uuid references public.teams(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  image_url text,
  created_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  creator_id uuid not null references public.profiles(id) on delete restrict,
  title text not null,
  event_type public.event_type not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  location text not null default '',
  details text not null default '',
  created_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);

create table public.event_attendance (
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status public.attendance_status not null,
  updated_at timestamptz not null default now(),
  primary key(event_id, user_id)
);

create table public.performances (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  event_name text not null,
  meet_name text not null default '',
  distance text not null,
  result_seconds numeric(8,2) not null check (result_seconds > 0),
  occurred_on date not null,
  is_personal_record boolean not null default false,
  created_at timestamptz not null default now()
);

create index posts_created_at_idx on public.posts(created_at desc);
create index memberships_team_status_idx on public.team_memberships(team_id, status);
create index events_team_starts_idx on public.events(team_id, starts_at);
create index performances_athlete_date_idx on public.performances(athlete_id, occurred_on desc);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', ''),
    coalesce((new.raw_user_meta_data ->> 'role')::public.user_role, 'athlete')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users for each row execute procedure public.handle_new_user();

create or replace function public.is_team_manager(target_team uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.teams t
    where t.id = target_team and t.owner_id = auth.uid()
  ) or exists (
    select 1 from public.team_memberships m
    where m.team_id = target_team and m.user_id = auth.uid()
      and m.status = 'approved' and m.role in ('coach', 'admin')
  );
$$;

create or replace function public.is_team_member(target_team uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.team_memberships m
    where m.team_id = target_team and m.user_id = auth.uid() and m.status = 'approved'
  );
$$;

alter table public.profiles enable row level security;
alter table public.teams enable row level security;
alter table public.team_memberships enable row level security;
alter table public.posts enable row level security;
alter table public.events enable row level security;
alter table public.event_attendance enable row level security;
alter table public.performances enable row level security;

create policy "authenticated profiles are discoverable" on public.profiles for select to authenticated using (true);
create policy "users update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "teams are discoverable" on public.teams for select to authenticated using (true);
create policy "coaches and admins create teams" on public.teams for insert to authenticated with check (
  owner_id = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('coach', 'school_admin'))
);
create policy "team managers update teams" on public.teams for update to authenticated using (public.is_team_manager(id));

create policy "memberships visible to applicant or team" on public.team_memberships for select to authenticated using (
  user_id = auth.uid() or public.is_team_member(team_id) or public.is_team_manager(team_id)
);
create policy "users apply to teams" on public.team_memberships for insert to authenticated with check (user_id = auth.uid());
create policy "managers decide membership" on public.team_memberships for update to authenticated using (public.is_team_manager(team_id));
create policy "users leave teams" on public.team_memberships for delete to authenticated using (user_id = auth.uid() or public.is_team_manager(team_id));

create policy "global and member posts are readable" on public.posts for select to authenticated using (team_id is null or public.is_team_member(team_id));
create policy "users create own posts" on public.posts for insert to authenticated with check (
  author_id = auth.uid() and (team_id is null or public.is_team_member(team_id))
);
create policy "authors delete own posts" on public.posts for delete to authenticated using (author_id = auth.uid());

create policy "team events visible to members" on public.events for select to authenticated using (public.is_team_member(team_id) or public.is_team_manager(team_id));
create policy "team managers create events" on public.events for insert to authenticated with check (creator_id = auth.uid() and public.is_team_manager(team_id));
create policy "team managers update events" on public.events for update to authenticated using (public.is_team_manager(team_id));
create policy "team managers delete events" on public.events for delete to authenticated using (public.is_team_manager(team_id));

create policy "team attendance is visible" on public.event_attendance for select to authenticated using (
  exists (select 1 from public.events e where e.id = event_id and (public.is_team_member(e.team_id) or public.is_team_manager(e.team_id)))
);
create policy "users create own attendance" on public.event_attendance for insert to authenticated with check (user_id = auth.uid());
create policy "users update own attendance" on public.event_attendance for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "athlete performances are discoverable" on public.performances for select to authenticated using (true);
create policy "athletes log own performances" on public.performances for insert to authenticated with check (athlete_id = auth.uid());
create policy "athletes update own performances" on public.performances for update to authenticated using (athlete_id = auth.uid());
create policy "athletes delete own performances" on public.performances for delete to authenticated using (athlete_id = auth.uid());
