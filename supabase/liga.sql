-- Wochenliga (Tobias, 20.12.2026): Wer einen Ranglisten-Namen hat und in der Woche Blitze sammelt, ist automatisch dabei.
-- Woche = Montag bis Sonntag, Uhrzeit Europe/Berlin. Gruppen zu höchstens 20 Spielern derselben Stufe.
-- Punkte = in der Woche gesammelte Blitze. Am Wochenende steigt das beste Viertel auf (höchstens 5), das schlechteste ab.
-- Stufen: 0 Holz, 1 Bronze, 2 Silber, 3 Gold, 4 Diamant.
--
-- Nach leaderboard.sql und sicherheit.sql im SQL-Editor des Supabase-Projekts ausführen. Mehrfach ausführen schadet nicht.
-- Gespeichert wird je Woche: Stufe, Gruppe, Punkte, Ergebnis; nach 4 Wochen gelöscht. Dazu je Spieler die aktuelle Stufe.
-- Der Wochenwechsel läuft von selbst beim ersten Aufruf in der neuen Woche (kein Zeitplaner nötig).

begin;

alter table public.lb_players add column if not exists league_tier smallint not null default 0;

create table if not exists public.league_members (
  week date not null,
  player_id uuid not null references public.lb_players(id) on delete cascade,
  tier smallint not null,
  grp int not null,
  points int not null default 0,
  joined_at timestamptz not null default now(),
  result smallint,                       -- nach dem Wochenwechsel: 1 auf, 0 bleibt, -1 ab
  primary key (week, player_id)
);
create index if not exists league_members_group on public.league_members (week, tier, grp);
create index if not exists league_members_player on public.league_members (player_id);

create table if not exists public.league_weeks (week date primary key, done_at timestamptz not null default now());

alter table public.league_members enable row level security;
alter table public.league_weeks enable row level security;
revoke all on public.league_members, public.league_weeks from anon, authenticated;

-- Montag der laufenden Woche nach deutscher Zeit.
create or replace function public.league_week() returns date
language sql stable as $$ select date_trunc('week', (now() at time zone 'Europe/Berlin'))::date $$;

-- Größe der Auf- und Abstiegszone: ein Viertel der Gruppe, höchstens 5 (bei 20 Spielern genau 5).
create or replace function public.league_zone(p_size int) returns int
language sql immutable as $$ select least(5, greatest(coalesce(p_size, 0), 0) / 4) $$;

-- Platz in der Gruppe: mehr Punkte vorn, bei Gleichstand wer früher in der Woche dabei war.
create or replace view public.league_ranked with (security_invoker = true) as
  select m.*,
         (row_number() over (partition by m.week, m.tier, m.grp order by m.points desc, m.joined_at asc, m.player_id))::int as rk,
         (count(*) over (partition by m.week, m.tier, m.grp))::int as size
  from public.league_members m
  join public.lb_players p on p.id = m.player_id
  -- Ausgeblendete und nicht bestätigte Spieler zählen nicht: unsichtbar, ohne Platz und ohne Einfluss auf Auf- und Abstieg.
  where not p.hidden and p.age_confirmed_at is not null;
revoke all on public.league_ranked from anon, authenticated;

-- Wochenwechsel für alle abgeschlossenen Wochen, genau einmal je Woche. Nur intern aufrufbar.
create or replace function public.league_rollover() returns void
language plpgsql volatile security definer set search_path = public, extensions as $$
declare v_week date;
begin
  -- Aufräumen bei jedem Liga-Aufruf (über den Primärschlüssel schnell), nicht nur beim Wochenwechsel.
  delete from league_members where week < league_week() - 28;
  delete from league_weeks where week < league_week() - 28;
  if not exists (select 1 from league_members m where m.week < league_week()
                 and not exists (select 1 from league_weeks w where w.week = m.week)) then
    return;
  end if;
  perform pg_advisory_xact_lock(hashtext('zugzy_league'));
  for v_week in
    select distinct m.week from league_members m
    where m.week < league_week() and not exists (select 1 from league_weeks w where w.week = m.week)
    order by m.week
  loop
    update league_members set result = 0 where week = v_week;   -- wer nicht gewertet wird (z. B. ausgeblendet), bleibt
    update league_members m set result = case
        when r.rk <= league_zone(r.size) and r.tier < 4 then 1
        when r.rk > r.size - league_zone(r.size) and r.tier > 0 then -1
        else 0 end
      from league_ranked r
      where r.week = v_week and m.week = v_week and m.player_id = r.player_id;
    update lb_players p set league_tier = greatest(0, least(4, m.tier + coalesce(m.result, 0)))
      from league_members m where m.week = v_week and m.player_id = p.id;
    insert into league_weeks (week) values (v_week) on conflict do nothing;
  end loop;
end $$;

-- Punkte der laufenden Woche melden (Summe der Woche; sie steigt nur). Beim ersten Melden mit Punkten tritt man bei.
-- p_week = Montag der Woche, für die die App zählt; eine andere Woche als die laufende → 'week_over' (dann verwerfen).
-- Gibt die gespeicherten Punkte zurück, oder null, wenn man (noch) nicht dabei ist.
create or replace function public.league_report_points(p_id uuid, p_secret text, p_week date, p_points int) returns int
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  v_week date := league_week();
  v_player lb_players%rowtype;
  v_grp int;
  v int;
begin
  perform lb_auth(p_id, p_secret);
  perform league_rollover();
  if p_week is distinct from v_week then raise exception 'week_over'; end if;
  -- Schutz gegen Fantasiewerte: höchstens 100 000 Blitze je bisherigem Tag der Woche (wie bei lb_report_blitze)
  if p_points is null or p_points < 0
     or p_points > 100000 * (((now() at time zone 'Europe/Berlin')::date - v_week) + 1) then
    raise exception 'points_out_of_range';
  end if;
  update league_members set points = greatest(points, p_points) where week = v_week and player_id = p_id returning points into v;
  if found then return v; end if;

  select * into v_player from lb_players where id = p_id;
  if p_points = 0 or v_player.hidden then return null; end if;
  if v_player.age_confirmed_at is null then raise exception 'age_required'; end if;

  -- Gruppe suchen; die Sperre verhindert, dass zwei gleichzeitige Beitritte eine Gruppe überfüllen.
  perform pg_advisory_xact_lock(hashtext('zugzy_league_join'));
  select grp into v_grp from league_members
    where week = v_week and tier = v_player.league_tier
    group by grp having count(*) < 20 order by grp limit 1;
  if v_grp is null then
    select coalesce(max(grp), 0) + 1 into v_grp from league_members where week = v_week and tier = v_player.league_tier;
  end if;
  insert into league_members (week, player_id, tier, grp, points) values (v_week, p_id, v_player.league_tier, v_grp, p_points)
    on conflict (week, player_id) do update set points = greatest(league_members.points, excluded.points)
    returning points into v;
  return v;
end $$;

-- Die eigene Gruppe der laufenden Woche; leer, wenn man noch nicht dabei ist.
-- zone: 'up' = Aufstiegsplatz, 'down' = Abstiegsplatz, null = bleibt. id = Spieler-Kennung (für das Profil, 21.12.2026).
-- Rückgabe geändert → alte Fassung erst entfernen (create or replace kann den Rückgabetyp nicht ändern).
drop function if exists public.league_standings(uuid, text);
create function public.league_standings(p_id uuid, p_secret text)
returns table (rank int, name text, points int, me boolean, zone text, id uuid)
language plpgsql volatile security definer set search_path = public, extensions as $$
begin
  perform lb_auth(p_id, p_secret);
  perform league_rollover();
  return query
    select r.rk, p.name, r.points, r.player_id = p_id,
           case when r.rk <= league_zone(r.size) and r.tier < 4 then 'up'
                when r.rk > r.size - league_zone(r.size) and r.tier > 0 then 'down' end,
           r.player_id
    from league_ranked r
    join league_members mine on mine.week = r.week and mine.tier = r.tier and mine.grp = r.grp and mine.player_id = p_id
    join lb_players p on p.id = r.player_id
    where r.week = league_week()
    order by r.rk;
end $$;

-- Eigener Stand: Stufe, Woche, Wochenende, dabei?, Ergebnis der letzten Woche (null, wenn nicht dabei).
create or replace function public.league_status(p_id uuid, p_secret text) returns json
language plpgsql volatile security definer set search_path = public, extensions as $$
declare v_last league_members%rowtype;
begin
  perform lb_auth(p_id, p_secret);
  perform league_rollover();
  select * into v_last from league_members where week = league_week() - 7 and player_id = p_id;
  return json_build_object(
    'tier', (select league_tier from lb_players where id = p_id),
    'week', league_week(),
    'week_end', ((league_week() + 7)::timestamp at time zone 'Europe/Berlin'),
    'joined', exists (select 1 from league_members where week = league_week() and player_id = p_id),
    'last_tier', v_last.tier,
    'last_result', v_last.result);
end $$;

revoke all on function public.league_week(), public.league_zone(int), public.league_rollover(),
  public.league_report_points(uuid, text, date, int), public.league_standings(uuid, text), public.league_status(uuid, text)
  from public, anon, authenticated;
grant execute on function public.league_report_points(uuid, text, date, int), public.league_standings(uuid, text),
  public.league_status(uuid, text) to anon, authenticated;

commit;

notify pgrst, 'reload schema';
