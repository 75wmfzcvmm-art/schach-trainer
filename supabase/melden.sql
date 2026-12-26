-- Melden und Sperren von Ranglisten-Namen ohne Konto (25.12.2026, Apple-Richtlinie 1.2, Rechts-Todo 5).
-- Nach leaderboard.sql, sicherheit.sql, liga.sql und profil.sql im SQL-Editor des Supabase-Projekts ausführen.
-- Mehrfach ausführen schadet nicht. Nach jedem erneuten Ausführen von leaderboard.sql
-- diese Datei noch einmal ausführen (sonst gilt wieder die alte, kürzere Wortsperre).
--
-- 1. Wer selbst in der Rangliste steht, kann einen Namen melden (Grund aus fester Liste, kein freier Text).
--    Gespeichert: gemeldeter Spieler und Name, wer gemeldet hat, Grund, Zeitpunkt. Nach 180 Tagen gelöscht.
--    Meldungen blenden niemanden von selbst aus, sonst könnten wenige Leute fremde Namen verschwinden lassen.
--    Umbenennen oder Löschen lässt eine Meldung nicht verschwinden: Name, Grund und Zeitpunkt bleiben.
-- 2. Tobias sieht offene Meldungen und blendet Namen von Hand aus (Befehle am Ende der Datei).
-- 3. Gesperrte Namen lassen sich nicht noch einmal anlegen, auch nicht leicht verändert (B0e_ser statt Boeser);
--    die Wortsperre kennt mehr Wörter und dieselben einfachen Tricks (h1tl3r).
-- 4. Feste Suchpfade für vier Hilfsfunktionen (Hinweis des Supabase-Sicherheitsberichts vom 25.12.2026).

begin;

create table if not exists public.lb_name_reports (
  id bigint generated always as identity primary key,
  player uuid references public.lb_players(id) on delete set null,  -- leer: der gemeldete Spieler hat sich gelöscht
  reporter uuid not null references public.lb_players(id) on delete cascade,
  name text not null,                       -- der Name zum Zeitpunkt der Meldung
  reason text not null check (reason in ('offensive', 'impersonation', 'cheating', 'other')),
  created_at timestamptz not null default now(),
  done_at timestamptz,                      -- von Tobias bearbeitet
  unique (player, reporter, name)
);
-- Falls schon eine frühere Fassung dieser Datei lief: Meldungen sollen das Löschen des Spielers überstehen.
alter table public.lb_name_reports alter column player drop not null;
alter table public.lb_name_reports drop constraint if exists lb_name_reports_player_fkey;
alter table public.lb_name_reports add constraint lb_name_reports_player_fkey
  foreign key (player) references public.lb_players(id) on delete set null;
create index if not exists lb_name_reports_reporter on public.lb_name_reports (reporter, created_at);
create index if not exists lb_name_reports_created on public.lb_name_reports (created_at);
alter table public.lb_name_reports enable row level security;
revoke all on public.lb_name_reports from public, anon, authenticated;

create table if not exists public.lb_blocked_names (
  name_lower text primary key,
  created_at timestamptz not null default now()
);
alter table public.lb_blocked_names enable row level security;
revoke all on public.lb_blocked_names from public, anon, authenticated;

-- Benutzername: 3–20 Zeichen, Wortsperre (auch mit Ziffern statt Buchstaben und mit _ oder - dazwischen), gesperrte Namen.
-- Die Wortliste steht genauso in app/src/core/leaderboard.ts. translate(…) macht aus „B0e_ser“ wieder „boeser“.
create or replace function public.lb_valid_name(p_name text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(p_name ~ '^[A-Za-z0-9ÄÖÜäöüß_-]{3,20}$', false)
     and lower(p_name) !~ w.words
     and translate(lower(p_name), '013457_-', 'oieast') !~ w.words
     and not exists (select 1 from lb_blocked_names b
                     where translate(b.name_lower, '013457_-', 'oieast') = translate(lower(p_name), '013457_-', 'oieast'))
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
    -- Schon erledigt, aber wieder gemeldet: neu öffnen. Eine offene Meldung zählt weiter nur einmal.
    on conflict (player, reporter, name) do update set done_at = null, reason = excluded.reason, created_at = now()
      where lb_name_reports.done_at is not null;
end $$;

-- Nur für Tobias im SQL-Editor: offene Meldungen, je Spieler und Name zusammengefasst, mit fertigen Befehlen.
-- heutiger_name ist leer, wenn sich der Spieler gelöscht hat.
drop view if exists public.lb_open_reports;
create view public.lb_open_reports with (security_invoker = true) as
  select r.name as gemeldeter_name, p.name as heutiger_name, count(*)::int as meldungen,
         string_agg(distinct r.reason, ', ') as gruende, min(r.created_at) as zuerst, p.hidden as ausgeblendet,
         format('select public.lb_moderate(%L, true%s);', r.name, ', ' || quote_literal(r.player)) as sperren,
         format('select public.lb_moderate(%L, false%s);', r.name, ', ' || quote_literal(r.player)) as unbegruendet
  from public.lb_name_reports r left join public.lb_players p on p.id = r.player
  where r.done_at is null
  group by r.player, p.name, r.name, p.hidden
  order by count(*) desc, min(r.created_at);
revoke all on public.lb_open_reports from public, anon, authenticated;

-- Nur für Tobias: über genau einen Namen entscheiden. p_player ist der gemeldete Spieler, auch wenn er inzwischen anders heißt.
--   true:  Name sperren, den gemeldeten Spieler und den heutigen Träger des Namens ausblenden.
--   false: Name freigeben, Spieler wieder zeigen – außer sein heutiger Name ist gesperrt.
-- Erledigt werden nur Meldungen zu diesem Namen. Gibt zurück, wie viele Spieler betroffen sind
-- (0: niemand heißt gerade so; gesperrt oder freigegeben ist der Name trotzdem).
drop function if exists public.lb_moderate(text, boolean);
create or replace function public.lb_moderate(p_name text, p_hide boolean, p_player uuid default null) returns int
language plpgsql volatile security invoker set search_path = public as $$
declare v_n int;
begin
  if p_name is null or p_hide is null then raise exception 'moderate_invalid'; end if;
  if p_hide then
    insert into lb_blocked_names (name_lower) values (lower(p_name)) on conflict do nothing;
    update lb_players set hidden = true where id = p_player or lower(name) = lower(p_name);
  else
    delete from lb_blocked_names
      where translate(name_lower, '013457_-', 'oieast') = translate(lower(p_name), '013457_-', 'oieast');
    update lb_players p set hidden = false
      where (p.id = p_player or (p_player is null and lower(p.name) = lower(p_name)))
        and not exists (select 1 from lb_blocked_names b
                        where translate(b.name_lower, '013457_-', 'oieast') = translate(lower(p.name), '013457_-', 'oieast'));
  end if;
  get diagnostics v_n = row_count;
  update lb_name_reports set done_at = now()
    where done_at is null and lower(name) = lower(p_name) and (p_player is null or player = p_player);
  return v_n;
end $$;

-- Hinweis „function_search_path_mutable“: Suchpfad festlegen.
alter function public.lb_hash(text) set search_path = '';
alter function public.league_week() set search_path = '';
alter function public.league_zone(int) set search_path = '';

revoke all on function public.lb_report_name(uuid, text, uuid, text), public.lb_moderate(text, boolean, uuid) from public, anon, authenticated;
grant execute on function public.lb_report_name(uuid, text, uuid, text) to anon, authenticated;

commit;

notify pgrst, 'reload schema';

-- Offene Meldungen ansehen (am besten einmal am Tag, spätestens nach einer Meldung per E-Mail):
--   select * from public.lb_open_reports;
-- Dann den Befehl aus der Spalte „sperren“ oder „unbegruendet“ kopieren und ausführen.
-- Meldung per E-Mail, nur der Name ist bekannt:  select public.lb_moderate('DerName', true);
-- Wieder freigeben:                              select public.lb_moderate('DerName', false);
