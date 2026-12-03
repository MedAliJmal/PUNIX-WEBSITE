-- PUNIX Recruitment Center
create table if not exists public.recruitment_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  division text not null check (division in ('valorant_male_academy','valorant_male_main','valorant_female_academy','staff')),
  applicant_name text not null check (char_length(btrim(applicant_name)) between 2 and 60),
  riot_id text,
  age integer check (age between 13 and 99),
  gender text check (gender in ('male','female','prefer_not_to_say')),
  game_role text,
  current_rank text,
  peak_rank text,
  experience text,
  availability text,
  staff_position text check (staff_position in ('coach','analyst','team_manager') or staff_position is null),
  portfolio_url text,
  motivation text not null check (char_length(btrim(motivation)) between 20 and 2000),
  status text not null default 'pending' check (status in ('pending','reviewing','accepted','rejected')),
  admin_notes text,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists recruitment_applications_user_created_idx
  on public.recruitment_applications(user_id, created_at desc);
create index if not exists recruitment_applications_status_created_idx
  on public.recruitment_applications(status, created_at desc);
alter table public.recruitment_applications enable row level security;
drop policy if exists "Applicants submit their own recruitment applications" on public.recruitment_applications;
create policy "Applicants submit their own recruitment applications"
on public.recruitment_applications for insert to authenticated
with check (user_id = (select auth.uid()) and status = 'pending' and reviewed_by is null and reviewed_at is null);
drop policy if exists "Applicants read their own recruitment applications" on public.recruitment_applications;
create policy "Applicants read their own recruitment applications"
on public.recruitment_applications for select to authenticated
using (user_id = (select auth.uid()));
drop policy if exists "PUNIX admins manage recruitment applications" on public.recruitment_applications;
create policy "PUNIX admins manage recruitment applications"
on public.recruitment_applications for all to authenticated
using ((select private.has_role('admin'::text)))
with check ((select private.has_role('admin'::text)));
grant select, insert on public.recruitment_applications to authenticated;
grant update, delete on public.recruitment_applications to authenticated;
notify pgrst, 'reload schema';
