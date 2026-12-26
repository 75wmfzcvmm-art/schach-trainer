-- Melden und Sperren von Ranglisten-Namen ohne Konto (25.12.2026, Apple-Richtlinie 1.2, Rechts-Todo 5).
-- Nach leaderboard.sql, sicherheit.sql, liga.sql und profil.sql im SQL-Editor des Supabase-Projekts ausführen.
-- Mehrfach ausführen schadet nicht. Nach jedem erneuten Ausführen von leaderboard.sql diese Datei noch einmal ausführen
-- (sonst gilt wieder die alte, kürzere Wortsperre).
--
-- 1. Wer selbst in der Rangliste steht, kann einen Namen melden (Grund aus fester Liste, kein freier Text).
--    Gespeichert: gemeldeter Spieler und Name, wer gemeldet hat, Grund, Zeitpunkt. Nach 180 Tagen gelöscht.
--    Meldungen blenden niemanden von selbst aus, sonst könnten wenige Leute fremde Namen verschwinden lassen.
-- 2. Tobias sieht offene Meldungen und blendet Namen von Hand aus (Befehle am Ende der Datei).
-- 3. Gesperrte Namen lassen sich nicht noch einmal anlegen; die Wortsperre kennt mehr Wörter und einfache Tricks (h1tl3r).
-- 4. Feste Suchpfade für vier Hilfsfunktionen (Hinweis des Supabase-Sicherheitsberichts vom 25.12.2026).

begin;

-- Eigener Tabellenname: lb_reports gehört zu account.sql und hat einen anderen Aufbau.
create table if not exists public.lb_name_reports (
  id bigint generated always as identity primary key,
  player uuid not null references public.lb_players(id) on delete cascade,
  reporter uuid not null references public.lb_players(id) on delete cascade,
  name text not null,                       -- der Name zum Zeitpunkt der Meldung
  reason text not null check (reason in ('offensive', 'impersonation', 'cheating', 'other')),
  created_at timestamptz not null default now(),
  done_at timestamptz,                      -- von Tobias bearbeitet
  unique (player, reporter, name)
);
create index if not exists lb_name_reports_reporter on public.lb_name_reports (reporter, created_at);
create index if not exists lb_name_reports_created on public.lb_name_reports (created_at);
alter table public.lb_name_reports enable row level security;
revoke all on public.lb_name_reports from public, anon, authenticated;

-- Gleicher Aufbau wie in account.sql.
create table if not exists public.lb_blocked_names (
  name_lower text primary key,
  created_at timestamptz not null default now()
);
alter table public.lb_blocked_names enable row level security;
revoke all on public.lb_blocked_names from public, anon, authenticated;

-- Benutzername: 3–20 Zeichen, Wortsperre (auch mit Ziffern statt Buchstaben und mit _ oder - dazwischen), gesperrte Namen.
-- Die Wortliste steht genauso in app/src/core/leaderboard.ts.
create or replace function public.lb_valid_name(p_name text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(p_name ~ '^[A-Za-z0-9ÄÖÜäöüß_-]{3,20}$', false)
     and lower(p_name) !~ w.words
     and translate(lower(p_name), '013457_-', 'oieast') !~ w.words
     and not exists (select 1 from lb_blocked_names b where b.name_lower = lower(p_name))
  from (select '(arsch|fick|hure|nazi|hitler|fotze|wichser|nigg|neger|schwuchtel|vergas|kanake|missgeburt|siegheil|fuck|cunt|bitch|faggot|porno|penis|admin|moderator|support|zugzy|anthropic|claude)'::text as words) w
$$;
revoke all on function public.lb_valid_name(text) from public, anon, authenticated;

create or replace function public.lb_report_name(p_id uuid, p_secret text, p_player uuid, p_reason text) returns void
language plpgsql volatile security definer set search_path = public, extensions as $$
declare v_name text;
begin
  perform lb_auth(p_id, p_secret);
  if p_player is null or p_player = p_id
     or p_reason is null or p_reason not in ('offensive', 'impersonation', 'cheating', 'other') then
    raise exception 'report_invalid';
  end if;
  delete from lb_name_reports where created_at < now() - interval '180 days';
  -- Nur was man auch sehen kann, lässt sich melden (sonst verrät die Antwort ausgeblendete Kennungen).
  select name into v_name from lb_players where id = p_player and not hidden and age_confirmed_at is not null;
  if v_name is null then raise exception 'report_invalid'; end if;
  -- Zwei gleichzeitige Aufrufe desselben Spielers nacheinander, damit die Grenze hält.
  perform pg_advisory_xact_lock(hashtextextended('zugzy_report:' || p_id::text, 0));
  if (select count(*) from lb_name_reports where reporter = p_id and created_at > now() - interval '1 day') >= 20 then
    raise exception 'report_limit';
  end if;
  insert into lb_name_reports (player, reporter, name, reason) values (p_player, p_id, v_name, p_reason)
    on conflict (player, reporter, name) do nothing;
end $$;

-- Nur für Tobias im SQL-Editor: offene Meldungen, je Name zusammengefasst.
create or replace view public.lb_open_reports with (security_invoker = true) as
  select r.player, p.name as heutiger_name, r.name as gemeldeter_name, count(*)::int as meldungen,
         string_agg(distinct r.reason, ', ') as gruende, min(r.created_at) as zuerst, p.hidden as ausgeblendet
  from public.lb_name_reports r join public.lb_players p on p.id = r.player
  where r.done_at is null
  group by r.player, p.name, r.name, p.hidden
  order by count(*) desc, min(r.created_at);
revoke all on public.lb_open_reports from public, anon, authenticated;

-- Nur für Tobias: Namen ausblenden und sperren bzw. Meldung ohne Folgen abschließen. Gibt die Zahl der betroffenen Spieler zurück.
create or replace function public.lb_moderate(p_name text, p_hide boolean) returns int
language plpgsql volatile security invoker set search_path = public as $$
declare v_id uuid;
begin
  select id into v_id from lb_players where lower(name) = lower(p_name);
  if v_id is null then return 0; end if;
  update lb_players set hidden = p_hide where id = v_id;
  if p_hide then
    insert into lb_blocked_names (name_lower) values (lower(p_name)) on conflict do nothing;
  else
    delete from lb_blocked_names where name_lower = lower(p_name);
  end if;
  update lb_name_reports set done_at = now() where player = v_id and done_at is null;
  return 1;
end $$;

-- Hinweis „function_search_path_mutable“: Suchpfad festlegen.
alter function public.lb_hash(text) set search_path = '';
alter function public.league_week() set search_path = '';
alter function public.league_zone(int) set search_path = '';

revoke all on function public.lb_report_name(uuid, text, uuid, text), public.lb_moderate(text, boolean) from public, anon, authenticated;
grant execute on function public.lb_report_name(uuid, text, uuid, text) to anon, authenticated;

commit;

notify pgrst, 'reload schema';

-- Offene Meldungen ansehen (am besten einmal am Tag, spätestens nach einer Meldung per E-Mail):
--   select * from public.lb_open_reports;
-- Namen ausblenden und sperren:            select public.lb_moderate('DerName', true);
-- Meldung war unbegründet oder freigeben:  select public.lb_moderate('DerName', false);
