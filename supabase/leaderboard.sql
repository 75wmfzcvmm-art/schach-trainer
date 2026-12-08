-- Rangliste nach Serie für den Schach-Muster-Trainer.
-- Einmal im SQL-Editor des Supabase-Projekts ausführen (Anleitung: docs/supabase-einrichten.md).
-- Die App (öffentlicher Schlüssel, Rolle „anon“) darf nur die lb_-Funktionen aufrufen, nie die Tabellen lesen.

create table if not exists public.lb_players (
  id uuid primary key default gen_random_uuid(),
  secret_hash text not null,
  name text not null,
  best int not null default 0,
  created_at timestamptz not null default now()
);
create unique index if not exists lb_players_name on public.lb_players (lower(name));

create table if not exists public.lb_days (
  player_id uuid not null references public.lb_players(id) on delete cascade,
  day date not null,
  primary key (player_id, day)
);

alter table public.lb_players enable row level security;
alter table public.lb_days enable row level security;
revoke all on public.lb_players, public.lb_days from anon, authenticated;

-- Benutzername: 3–20 Zeichen, Buchstaben (auch Umlaute), Ziffern, _ und -; grobe Wortsperre.
create or replace function public.lb_valid_name(p_name text) returns boolean
language sql immutable as $$
  select coalesce(p_name ~ '^[A-Za-z0-9ÄÖÜäöüß_-]{3,20}$', false)
     and lower(p_name) !~ '(arsch|fick|ficken|hure|nazi|hitler|fotze|wichser|nigg|neger|schwuchtel|vergas|admin|moderator|anthropic|claude)'
$$;

create or replace function public.lb_hash(p_secret text) returns text
language sql immutable as $$ select encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex') $$;

create or replace function public.lb_auth(p_id uuid, p_secret text) returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from lb_players where id = p_id and secret_hash = lb_hash(p_secret)) then
    raise exception 'not_allowed';
  end if;
end $$;

-- Aktuelle Serie: aufeinanderfolgende Tage bis zum letzten gemeldeten Tag, wenn dieser nicht älter als gestern ist.
create or replace function public.lb_streak(p_player uuid) returns int
language sql stable security definer set search_path = public as $$
  with recursive s(day, n) as (
    select max(day), 1 from lb_days where player_id = p_player having max(day) >= current_date - 1
    union all
    select s.day - 1, s.n + 1 from s join lb_days d on d.player_id = p_player and d.day = s.day - 1
  )
  select coalesce(max(n), 0)::int from s
$$;

create or replace function public.lb_register(p_name text) returns json
language plpgsql volatile security definer set search_path = public as $$
declare
  v_secret text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  v_id uuid;
begin
  if not lb_valid_name(p_name) then raise exception 'name_invalid'; end if;
  begin
    insert into lb_players (secret_hash, name) values (lb_hash(v_secret), p_name) returning id into v_id;
  exception when unique_violation then
    raise exception 'name_taken';
  end;
  return json_build_object('id', v_id, 'secret', v_secret);
end $$;

create or replace function public.lb_rename(p_id uuid, p_secret text, p_name text) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  perform lb_auth(p_id, p_secret);
  if not lb_valid_name(p_name) then raise exception 'name_invalid'; end if;
  begin
    update lb_players set name = p_name where id = p_id;
  exception when unique_violation then
    raise exception 'name_taken';
  end;
end $$;

create or replace function public.lb_remove(p_id uuid, p_secret text) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  perform lb_auth(p_id, p_secret);
  delete from lb_players where id = p_id;
end $$;

-- „Heute trainiert“: nur Tage von gestern bis morgen (Zeitzonen, kurz offline); gibt die aktuelle Serie zurück.
create or replace function public.lb_check_in(p_id uuid, p_secret text, p_day date) returns int
language plpgsql volatile security definer set search_path = public as $$
declare v_streak int;
begin
  perform lb_auth(p_id, p_secret);
  if p_day is null or p_day < current_date - 1 or p_day > current_date + 1 then raise exception 'day_out_of_range'; end if;
  insert into lb_days (player_id, day) values (p_id, p_day) on conflict do nothing;
  v_streak := lb_streak(p_id);
  update lb_players set best = greatest(best, v_streak) where id = p_id;
  return v_streak;
end $$;

-- Rekord „Karten in Folge richtig“: nur steigend, unmögliche Werte abgelehnt.
alter table public.lb_players add column if not exists best_combo int not null default 0;

create or replace function public.lb_report_combo(p_id uuid, p_secret text, p_combo int) returns int
language plpgsql volatile security definer set search_path = public as $$
declare v int;
begin
  perform lb_auth(p_id, p_secret);
  if p_combo is null or p_combo < 0 or p_combo > 1000 then raise exception 'combo_out_of_range'; end if;
  update lb_players set best_combo = greatest(best_combo, p_combo) where id = p_id returning best_combo into v;
  return v;
end $$;

-- Rangliste: die besten p_limit (höchstens 100) nach Rekord Karten in Folge, dann Serie (Tage), dann früher
-- angemeldet; dazu die eigene Zeile.
drop function if exists public.lb_top(int, uuid);
create function public.lb_top(p_limit int, p_id uuid default null)
returns table (rank int, name text, combo int, streak int, me boolean)
language sql stable security definer set search_path = public as $$
  with s as (
    select p.id, p.name, p.best_combo, lb_streak(p.id) as streak, p.created_at from lb_players p
  ), r as (
    select s.*, (rank() over (order by s.best_combo desc, s.streak desc, s.created_at asc))::int as rk from s
  )
  select r.rk, r.name, r.best_combo, r.streak, coalesce(r.id = p_id, false)
  from r
  where r.rk <= least(greatest(coalesce(p_limit, 10), 1), 100) or r.id = p_id
  order by r.rk, r.name
$$;

-- Nur die öffentlichen Funktionen sind für die App aufrufbar.
revoke all on function public.lb_valid_name(text), public.lb_hash(text), public.lb_auth(uuid, text), public.lb_streak(uuid),
  public.lb_register(text), public.lb_rename(uuid, text, text), public.lb_remove(uuid, text),
  public.lb_check_in(uuid, text, date), public.lb_report_combo(uuid, text, int), public.lb_top(int, uuid) from public, anon, authenticated;
grant execute on function public.lb_register(text), public.lb_rename(uuid, text, text), public.lb_remove(uuid, text),
  public.lb_check_in(uuid, text, date), public.lb_report_combo(uuid, text, int), public.lb_top(int, uuid) to anon, authenticated;
