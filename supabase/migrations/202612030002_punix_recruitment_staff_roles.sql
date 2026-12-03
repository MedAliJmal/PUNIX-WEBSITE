-- Expand PUNIX recruitment to cover competitive and non-playing staff roles.
alter table public.recruitment_applications
  add column if not exists application_details jsonb not null default '{}'::jsonb;

alter table public.recruitment_applications
  drop constraint if exists recruitment_applications_staff_position_check;
alter table public.recruitment_applications
  add constraint recruitment_applications_staff_position_check
  check (staff_position in (
    'head_coach','assistant_coach','analyst','team_manager','performance_coach',
    'scout','social_media_manager','content_creator','video_editor',
    'graphic_designer','community_manager'
  ) or staff_position is null);

alter table public.recruitment_applications
  drop constraint if exists recruitment_applications_status_check;
alter table public.recruitment_applications
  add constraint recruitment_applications_status_check
  check (status in ('pending','reviewing','interview','accepted','rejected'));

notify pgrst, 'reload schema';
