-- Konten: Anmelden mit E-Mail, Google oder Apple, Lernstand sichern (26.12.2026, ersetzt die nie benutzte Fassung vom 12.12.).
-- Als letzte Datei im SQL-Editor des Supabase-Projekts ausführen, nach leaderboard, sicherheit, liga, profil und melden.
-- Mehrfach ausführen schadet nicht.
--
-- 1. Kein direkter Zugriff auf Tabellen, nur die Funktionen acct_* – und nur für den eigenen Zugang (acct_uid).
-- 2. acct_uid prüft bei jedem Aufruf: Sitzung noch gültig (abgemeldet oder gelöscht wirkt sofort, nicht erst nach einer Stunde),
--    kein anonymer Zugang, keine Passwort-Sitzung. Passwörter gibt es in Zugzy nicht; sonst könnte jemand eine fremde
--    E-Mail-Adresse mit eigenem Passwort vormerken und später mitlesen.
-- 3. Konto nur mit Bestätigung „mindestens 16“ (acct_start), sonst wird nichts gespeichert.
-- 4. Lernstand mit Versionsnummer: Ein Gerät kann den neueren Stand eines anderen nicht überschreiben.

begin;

do $$ begin
  if to_regclass('public.lb_name_reports') is null then raise exception 'Bitte zuerst melden.sql ausführen.'; end if;
end $$;

-- Wer ruft auf? Wirft 'not_signed_in', wenn die Anmeldung nicht (mehr) gilt.
create or replace function public.acct_uid() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_jwt jsonb := auth.jwt();
begin
  if v_uid is null
     or coalesce((v_jwt->>'is_anonymous')::boolean, false)
     or coalesce(v_jwt->'amr', '[]'::jsonb) @> '[{"method":"password"}]'::jsonb
     or not exists (select 1 from auth.sessions s
                    where s.id = (v_jwt->>'session_id')::uuid and s.user_id = v_uid
                      and (s.not_after is null or s.not_after > now())) then
    raise exception 'not_signed_in';
  end if;
  return v_uid;
end $$;

-- Wie acct_uid, aber Aufrufe derselben Person warten aufeinander, und erst danach wird die Sitzung geprüft.
-- Für alles, was eine Geheimkennung ausgibt: Sonst holt sich ein anderes Gerät genau während „überall abmelden“ noch eine neue.
create or replace function public.acct_lock() returns uuid
language plpgsql volatile security definer set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('zugzy_konto:' || auth.uid()::text, 0));
  return public.acct_uid();
end $$;

create table if not exists public.acct_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  age_confirmed_at timestamptz not null default now()
);
create table if not exists public.acct_progress (
  user_id uuid primary key references public.acct_users(user_id) on delete cascade,
  data jsonb not null,
  rev bigint not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.acct_users enable row level security;
alter table public.acct_progress enable row level security;
revoke all on public.acct_users, public.acct_progress from public, anon, authenticated;

-- Nach jedem Anmelden: Alter bestätigen, Konto anlegen.
create or replace function public.acct_start(p_age16 boolean) returns void
language plpgsql volatile security definer set search_path = public as $$
declare v_uid uuid := acct_uid();
begin
  if p_age16 is not true then raise exception 'age_required'; end if;
  insert into acct_users (user_id) values (v_uid) on conflict do nothing;
end $$;

-- Eigener Ranglisten-Eintrag mit frischer Geheimkennung (die alte gilt danach nicht mehr); null = noch keiner.
create or replace function public.acct_me() returns json
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_uid uuid := acct_lock();
  v_id uuid;
  v_name text;
  v_secret text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  update lb_players set secret_hash = lb_hash(v_secret) where user_id = v_uid returning id, name into v_id, v_name;
  if v_id is null then return null; end if;
  return json_build_object('id', v_id, 'name', v_name, 'secret', v_secret);
end $$;

-- Neuer Name für die Rangliste, gleich mit dem Konto verbunden.
create or replace function public.acct_register(p_name text, p_age16 boolean default false) returns json
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_uid uuid := acct_lock();
  v_secret text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  v_id uuid;
begin
  if p_age16 is not true then raise exception 'age_required'; end if;
  if exists (select 1 from lb_players where user_id = v_uid) then raise exception 'already_has_player'; end if;
  if not lb_valid_name(p_name) then raise exception 'name_invalid'; end if;
  if exists (select 1 from lb_players where lower(name) = lower(p_name)) then raise exception 'name_taken'; end if;
  perform lb_rate_check();
  begin
    insert into lb_players (secret_hash, name, user_id, age_confirmed_at) values (lb_hash(v_secret), p_name, v_uid, now()) returning id into v_id;
  exception when unique_violation then
    if exists (select 1 from lb_players where user_id = v_uid) then raise exception 'already_has_player'; end if;
    raise exception 'name_taken';
  end;
  return json_build_object('id', v_id, 'secret', v_secret);
end $$;

-- Vorhandenen Namen dieses Geräts mit dem Konto verbinden (nur mit seiner Geheimkennung).
create or replace function public.acct_claim(p_id uuid, p_secret text) returns json
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_uid uuid := acct_lock();
  v_name text;
begin
  if not exists (select 1 from acct_users where user_id = v_uid) then raise exception 'age_required'; end if;
  perform lb_auth(p_id, p_secret);
  begin
    update lb_players set user_id = v_uid, age_confirmed_at = coalesce(age_confirmed_at, now()) where id = p_id and user_id is null returning name into v_name;
  exception when unique_violation then
    raise exception 'already_has_player';
  end;
  if v_name is null then raise exception 'player_taken'; end if;
  return json_build_object('id', p_id, 'name', v_name);
end $$;

-- Lernstand holen. Hat das Gerät schon Version p_rev, kommt nur die Nummer zurück. null = noch nichts gesichert.
create or replace function public.acct_load(p_rev bigint default 0) returns json
language plpgsql stable security definer set search_path = public as $$
declare v_uid uuid := acct_uid();
begin
  return (select case when rev = p_rev then json_build_object('rev', rev) else json_build_object('rev', rev, 'data', data) end
          from acct_progress where user_id = v_uid);
end $$;

-- Lernstand sichern. p_rev = Version, auf der die Änderung aufbaut (0 = erste Sicherung). Sonst 'conflict'.
create or replace function public.acct_save(p_data jsonb, p_rev bigint) returns bigint
language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := acct_uid();
  v_rev bigint;
begin
  if not exists (select 1 from acct_users where user_id = v_uid) then raise exception 'age_required'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) > 2000000 then raise exception 'progress_invalid'; end if;
  -- Die Geheimkennung der Rangliste gehört nicht in die Sicherung (sie liegt sonst nur als Prüfsumme auf dem Server).
  if p_data ? 'player' then raise exception 'progress_invalid'; end if;
  if exists (select 1 from acct_progress where user_id = v_uid and updated_at > now() - interval '2 seconds') then raise exception 'too_fast'; end if;
  if coalesce(p_rev, 0) = 0 then
    insert into acct_progress (user_id, data) values (v_uid, p_data) on conflict do nothing returning rev into v_rev;
  else
    update acct_progress set data = p_data, rev = rev + 1, updated_at = now() where user_id = v_uid and rev = p_rev returning rev into v_rev;
  end if;
  if v_rev is null then raise exception 'conflict'; end if;
  return v_rev;
end $$;

-- Auf allen Geräten abmelden: Alle Sitzungen und die Geheimkennung der Rangliste enden zusammen. Die neue Kennung erfährt niemand;
-- wer sich wieder anmeldet, bekommt über acct_me eine eigene.
create or replace function public.acct_logout_all() returns void
language plpgsql volatile security definer set search_path = public, extensions as $$
declare v_uid uuid := acct_lock();
begin
  delete from auth.sessions where user_id = v_uid;
  update lb_players set secret_hash = lb_hash(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')) where user_id = v_uid;
end $$;

-- Konto löschen: Zugang, Sitzungen, Lernstand und verbundener Ranglisten-Eintrag, sofort und endgültig.
create or replace function public.acct_delete() returns void
language plpgsql volatile security definer set search_path = public as $$
declare v_uid uuid := acct_uid();
begin
  delete from auth.users where id = v_uid;
end $$;

-- Zweite Sicherung gegen Passwort-Zugänge: Supabase gibt dafür gar keine Sitzung aus.
-- Einschalten im Dashboard: Authentication → Hooks → „Customize Access Token (JWT) Claims“ → Postgres → acct_token_hook.
create or replace function public.acct_token_hook(event jsonb) returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
begin
  if event->>'authentication_method' in ('password', 'anonymous') then
    return jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'login_method_not_allowed'));
  end if;
  return event;
end $$;

revoke all on function public.acct_uid(), public.acct_lock(), public.acct_logout_all(), public.acct_start(boolean), public.acct_me(), public.acct_register(text, boolean),
  public.acct_claim(uuid, text), public.acct_load(bigint), public.acct_save(jsonb, bigint), public.acct_delete(),
  public.acct_token_hook(jsonb) from public, anon, authenticated;
grant execute on function public.acct_logout_all(), public.acct_start(boolean), public.acct_me(), public.acct_register(text, boolean),
  public.acct_claim(uuid, text), public.acct_load(bigint), public.acct_save(jsonb, bigint), public.acct_delete() to authenticated;
grant usage on schema public to supabase_auth_admin;
grant execute on function public.acct_token_hook(jsonb) to supabase_auth_admin;

commit;

notify pgrst, 'reload schema';
