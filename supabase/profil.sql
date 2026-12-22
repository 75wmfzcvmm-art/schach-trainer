-- Spielerprofile (21.12.2026): In der Rangliste auf einen Namen tippen → Statistiken und Errungenschaften.
-- Nach leaderboard.sql, sicherheit.sql und liga.sql im SQL-Editor des Supabase-Projekts ausführen.
-- Mehrfach ausführen schadet nicht.
--
-- Gespeichert werden je Spieler nur wenige Summen, die die App meldet: Tage trainiert, längste Tage-Serie,
-- gemeisterte Karten, gemeisterte Fallen und die Kennungen der erreichten Errungenschaften (z. B. "tage-7").
-- Blitze gesamt, beste Serie (Karten in Folge) und Liga-Stufe stehen schon in lb_players und werden nur dazugelesen.
-- Austragen (lb_remove) löscht das Profil mit.

begin;

create table if not exists public.lb_profiles (
  player_id uuid primary key references public.lb_players(id) on delete cascade,
  days_trained int not null default 0,
  longest_streak int not null default 0,
  mastered int not null default 0,
  traps int not null default 0,
  achievements text[] not null default '{}',
  updated_at timestamptz not null default now()
);
-- Höchstens 64 Errungenschaften, nur eine Ebene (auch für schon bestehende Tabellen nachgetragen).
-- Tabelle bis zum Ende sperren, damit die alte Meldefunktion nicht dazwischen schreibt; zu lange oder verschachtelte
-- Listen aus der ersten Fassung leeren (die App meldet sie beim nächsten Mal neu), sonst scheitert die Regel.
lock table public.lb_profiles in access exclusive mode;
update public.lb_profiles set achievements = '{}'
  where cardinality(achievements) > 64 or coalesce(array_ndims(achievements), 1) <> 1;
alter table public.lb_profiles drop constraint if exists lb_profiles_achievements_max;
alter table public.lb_profiles add constraint lb_profiles_achievements_max
  check (cardinality(achievements) <= 64 and coalesce(array_ndims(achievements), 1) = 1);
alter table public.lb_profiles enable row level security;
revoke all on public.lb_profiles from anon, authenticated;

-- Profil melden (mit Geheimkennung). Die Werte werden ersetzt, nicht addiert: Karten können wieder verlernt werden.
-- Schutz gegen Fantasiewerte und fremde Texte: Zahlen in festen Grenzen, Errungenschaften nur aus den 8 Familien
-- der App (Familie-Zahl), höchstens 64.
create or replace function public.lb_report_profile(
  p_id uuid, p_secret text, p_days int, p_longest int, p_mastered int, p_traps int, p_achievements text[]
) returns void
language plpgsql volatile security definer set search_path = public, extensions as $$
begin
  perform lb_auth(p_id, p_secret);
  -- Zuerst Größe und Form der Liste: cardinality zählt alle Einträge, auch bei verschachtelten Listen.
  if p_achievements is null or cardinality(p_achievements) > 64 or coalesce(array_ndims(p_achievements), 1) <> 1 then
    raise exception 'profile_out_of_range';
  end if;
  if p_days is null or p_days < 0 or p_days > 20000
     or p_longest is null or p_longest < 0 or p_longest > 20000
     or p_mastered is null or p_mastered < 0 or p_mastered > 100000
     or p_traps is null or p_traps < 0 or p_traps > p_mastered
     or exists (select 1 from unnest(p_achievements) a
                where a is null or a !~ '^(tage|serie|fallen|gemeistert|blitze|treue|eroeffnungen|grundlagen)-[0-9]{1,6}$') then
    raise exception 'profile_out_of_range';
  end if;
  insert into lb_profiles (player_id, days_trained, longest_streak, mastered, traps, achievements, updated_at)
    values (p_id, p_days, p_longest, p_mastered, p_traps,
            (select coalesce(array_agg(distinct a order by a), '{}') from unnest(p_achievements) a), now())
    on conflict (player_id) do update set
      days_trained = excluded.days_trained, longest_streak = excluded.longest_streak, mastered = excluded.mastered,
      traps = excluded.traps, achievements = excluded.achievements, updated_at = now();
end $$;

-- Profil lesen über die Kennung aus der Rangliste. Geht auch ohne eigenen Namen (p_id/p_secret leer).
-- Gleiche Sichtbarkeit wie lb_top: ausgeblendete und nicht bestätigte Spieler sieht nur man selbst, mit Geheimkennung.
-- Nicht sichtbar oder unbekannt → null. Ohne gemeldetes Profil (alte App) sind die Profilwerte null,
-- Name, Blitze, beste Serie und Liga-Stufe gibt es trotzdem.
create or replace function public.lb_profile(p_player uuid, p_id uuid default null, p_secret text default null) returns json
language sql stable security definer set search_path = public, extensions as $$
  select json_build_object(
    'name', p.name,
    'blitze', p.total_blitze,
    'combo', p.best_combo,
    'tier', p.league_tier,
    'streak', lb_streak(p.id),
    'days', f.days_trained,
    'longest', f.longest_streak,
    'mastered', f.mastered,
    'traps', f.traps,
    'achievements', f.achievements,
    'me', coalesce(p.id = p_id and p.secret_hash = lb_hash(p_secret), false))
  from lb_players p
  left join lb_profiles f on f.player_id = p.id
  where p.id = p_player
    and ((not p.hidden and p.age_confirmed_at is not null)
         or (p.id = p_id and p.secret_hash = lb_hash(p_secret)))
$$;

revoke all on function public.lb_report_profile(uuid, text, int, int, int, int, text[]), public.lb_profile(uuid, uuid, text)
  from public, anon, authenticated;
grant execute on function public.lb_report_profile(uuid, text, int, int, int, int, text[]), public.lb_profile(uuid, uuid, text)
  to anon, authenticated;

commit;

notify pgrst, 'reload schema';
