-- Konten, Meldungen und Lernstand für die Rangliste.
-- Einmal nach leaderboard.sql im SQL-Editor des Supabase-Projekts ausführen.

alter table public.lb_players
  add column if not exists user_id uuid unique references auth.users(id) on delete cascade,
  add column if not exists hidden boolean not null default false;

create table if not exists public.lb_reports (
  id bigint generated always as identity primary key,
  player uuid not null references public.lb_players(id) on delete cascade,
  reporter uuid references auth.users(id) on delete cascade,
  reason text check (char_length(reason) <= 200),
  created_at timestamptz default now(),
  unique (player, reporter)
);

-- Wann der Server einen Trainingstag gesehen hat (der Tag selbst darf ±1 vom Datum abweichen und ist daher fälschbar).
alter table public.lb_days add column if not exists seen_at timestamptz not null default now();

-- Durch Moderation gesperrte Namen bleiben gesperrt, auch wenn der Spieler sich löscht und neu anlegt.
create table if not exists public.lb_blocked_names (
  name_lower text primary key,
  created_at timestamptz not null default now()
);
alter table public.lb_blocked_names enable row level security;
revoke all on public.lb_blocked_names from anon, authenticated;

create or replace function public.lb_valid_name(p_name text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(p_name ~ '^[A-Za-z0-9ÄÖÜäöüß_-]{3,20}$', false)
     and lower(p_name) !~ '(arsch|fick|ficken|hure|nazi|hitler|fotze|wichser|nigg|neger|schwuchtel|vergas|admin|moderator|anthropic|claude)'
     and not exists (select 1 from lb_blocked_names b where b.name_lower = lower(p_name))
$$;
revoke all on function public.lb_valid_name(text) from public, anon, authenticated;

create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  data jsonb not null check (pg_column_size(data) <= 2000000),
  updated_at timestamptz not null default now()
);

alter table public.lb_reports enable row level security;
alter table public.user_progress enable row level security;
revoke all on public.lb_reports, public.user_progress from anon, authenticated;

drop policy if exists user_progress_select_own on public.user_progress;
drop policy if exists user_progress_insert_own on public.user_progress;
drop policy if exists user_progress_update_own on public.user_progress;
drop policy if exists user_progress_delete_own on public.user_progress;
create policy user_progress_select_own on public.user_progress for select to authenticated using (user_id = auth.uid());
create policy user_progress_insert_own on public.user_progress for insert to authenticated with check (user_id = auth.uid());
create policy user_progress_update_own on public.user_progress for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy user_progress_delete_own on public.user_progress for delete to authenticated using (user_id = auth.uid());
grant select, insert, update, delete on public.user_progress to authenticated;

-- Konto: vorhandenen Ranglisteneintrag abrufen und eine neue Geheimkennung ausgeben.
create or replace function public.acct_me() returns json
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_id uuid;
  v_name text;
  v_secret text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select id, name into v_id, v_name from lb_players where user_id = auth.uid() for update;
  if not found then return null; end if;
  update lb_players set secret_hash = lb_hash(v_secret) where id = v_id;
  return json_build_object('id', v_id, 'name', v_name, 'secret', v_secret);
end $$;

create or replace function public.acct_register(p_name text) returns json
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_secret text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  v_id uuid;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if exists (select 1 from lb_players where user_id = auth.uid()) then raise exception 'already_has_player'; end if;
  if not lb_valid_name(p_name) then raise exception 'name_invalid'; end if;
  begin
    insert into lb_players (secret_hash, name, user_id) values (lb_hash(v_secret), p_name, auth.uid()) returning id into v_id;
  exception when unique_violation then
    if exists (select 1 from lb_players where user_id = auth.uid()) then raise exception 'already_has_player'; end if;
    raise exception 'name_taken';
  end;
  return json_build_object('id', v_id, 'secret', v_secret);
end $$;

create or replace function public.acct_claim(p_id uuid, p_secret text) returns json
language plpgsql volatile security definer set search_path = public, extensions as $$
declare v_name text;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if exists (select 1 from lb_players where user_id = auth.uid()) then raise exception 'already_has_player'; end if;
  perform lb_auth(p_id, p_secret);
  select name into v_name from lb_players where id = p_id and user_id is null for update;
  if not found then raise exception 'player_taken'; end if;
  begin
    update lb_players set user_id = auth.uid() where id = p_id;
  exception when unique_violation then
    raise exception 'already_has_player';
  end;
  return json_build_object('id', p_id, 'name', v_name);
end $$;

create or replace function public.acct_report(p_player uuid, p_reason text) returns void
language plpgsql volatile security definer set search_path = public, extensions as $$
declare v_reporters int;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if exists (select 1 from lb_players where id = p_player and user_id = auth.uid()) then raise exception 'cannot_report_self'; end if;
  if char_length(p_reason) > 200 then raise exception 'reason_too_long'; end if;
  if (select count(*) from lb_reports where reporter = auth.uid() and created_at >= now() - interval '1 day') >= 20 then
    raise exception 'too_many_reports';
  end if;
  insert into lb_reports (player, reporter, reason) values (p_player, auth.uid(), p_reason) on conflict (player, reporter) do nothing;
  -- Nur Meldungen von etablierten Konten zählen (eigener Spieler, an mindestens 3 verschiedenen Server-Tagen trainiert, Konto älter als 2 Tage),
  -- damit niemand mit schnell angelegten Wegwerf-Konten fremde Namen ausblenden kann. Tobias kann jederzeit von Hand freigeben.
  select count(distinct r.reporter) into v_reporters
  from lb_reports r
  join auth.users u on u.id = r.reporter and u.created_at <= now() - interval '2 days'
  join lb_players rp on rp.user_id = r.reporter and not rp.hidden
  where r.player = p_player and (select count(distinct (d.seen_at at time zone 'utc')::date) from lb_days d where d.player_id = rp.id) >= 3;
  if v_reporters >= 3 then
    update lb_players set hidden = true where id = p_player;
    insert into lb_blocked_names (name_lower) select lower(name) from lb_players where id = p_player on conflict do nothing;
  end if;
end $$;

create or replace function public.acct_delete() returns void
language plpgsql volatile security definer set search_path = public, extensions as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- Rangliste: ID ergänzt, ausgeblendete Spieler bleiben nur für sich selbst sichtbar.
drop function if exists public.lb_top(int, uuid);
create function public.lb_top(p_limit int, p_id uuid default null)
returns table (rank int, name text, combo int, streak int, me boolean, id uuid)
language sql stable security definer set search_path = public, extensions as $$
  with s as (
    select p.id, p.name, p.best_combo, lb_streak(p.id) as streak, p.created_at
    from lb_players p where not p.hidden or p.id = p_id
  ), r as (
    select s.*, (rank() over (order by s.best_combo desc, s.streak desc, s.created_at asc))::int as rk from s
  )
  select r.rk, r.name, r.best_combo, r.streak, coalesce(r.id = p_id, false), r.id
  from r
  where r.rk <= least(greatest(coalesce(p_limit, 10), 1), 100) or r.id = p_id
  order by r.rk, r.name
$$;

-- Nur die vorgesehenen RPCs sind öffentlich erreichbar.
revoke all on function public.acct_me(), public.acct_register(text), public.acct_claim(uuid, text),
  public.acct_report(uuid, text), public.acct_delete(), public.lb_top(int, uuid) from public, anon, authenticated;
grant execute on function public.acct_me(), public.acct_register(text), public.acct_claim(uuid, text),
  public.acct_report(uuid, text), public.acct_delete() to authenticated;
grant execute on function public.lb_top(int, uuid) to anon, authenticated;

-- Freigeben von Hand: update lb_players set hidden = false where name = '…'; delete from lb_blocked_names where name_lower = lower('…');
-- Prüfung von Hand
-- select public.acct_me();
-- select public.acct_register('Testname');
-- select * from public.lb_top(10, null);
-- select public.acct_report('00000000-0000-0000-0000-000000000000', 'Test');
-- select public.acct_delete();
