  -- Sicherheit der Rangliste (Rechts-Todo 6 und 14), Stand 20.12.2026 (Blitze-Rangliste dazu).
  -- Nach leaderboard.sql (und, falls benutzt, account.sql) im SQL-Editor des Supabase-Projekts ausführen.
  -- Läuft auch, wenn account.sql nie ausgeführt wurde. Mehrfach ausführen schadet nicht; nach jedem erneuten Ausführen
  -- von leaderboard.sql oder account.sql diese Datei noch einmal ausführen.
  --
  -- 1. Rangliste erst ab 16: Anmelden nur mit Bestätigung „Ich bin mindestens 16 Jahre alt“.
  --    Wer schon vorher drin war und noch nicht bestätigt hat, ist für andere unsichtbar, bis er in der App bestätigt.
  -- 2. Begrenzung gegen Massen-Anmeldungen: höchstens 5 neue Namen pro Stunde und Internet-Anschluss,
  --    höchstens 200 pro Stunde insgesamt. Gespeichert wird nur eine Prüfsumme aus Adresse und geheimem Zufallswert
  --    (ohne den Zufallswert nicht zurückzurechnen), nach einem Tag gelöscht.
  --
  -- Wichtig: Die App-Version vor dem 12.12.2026 kann danach keine neuen Namen mehr anlegen (Meldung „Bitte bestätige …“).
  -- Also direkt danach die neue App-Version hochladen.
  
  begin;
  
  alter table public.lb_players
    add column if not exists age_confirmed_at timestamptz,
    add column if not exists user_id uuid unique references auth.users(id) on delete cascade,
    add column if not exists hidden boolean not null default false;
  
  -- Geheimer Zufallswert für die Prüfsumme der Adresse; nur die Datenbank selbst kann ihn lesen.
  create table if not exists public.lb_secret (
    one boolean primary key default true check (one),
    pepper text not null default encode(extensions.gen_random_bytes(32), 'hex')
  );
  insert into public.lb_secret default values on conflict do nothing;
  alter table public.lb_secret enable row level security;
  revoke all on public.lb_secret from anon, authenticated;
  
  create table if not exists public.lb_signups (
    ip_hash text not null,
    created_at timestamptz not null default now()
  );
  create index if not exists lb_signups_recent on public.lb_signups (ip_hash, created_at);
  alter table public.lb_signups enable row level security;
  revoke all on public.lb_signups from anon, authenticated;
  
  -- Wirft 'too_many', wenn von diesem Anschluss oder insgesamt zu viele Namen angelegt wurden; sonst wird der Versuch gezählt.
  -- Schlägt die Anmeldung danach fehl (z. B. Name vergeben), wird auch der Eintrag hier zurückgerollt.
  create or replace function public.lb_rate_check() returns void
  language plpgsql volatile security definer set search_path = public, extensions as $$
  declare
    v_headers json := nullif(current_setting('request.headers', true), '')::json;
    -- Nur die Angabe von Cloudflare (vor Supabase) zählt: die überschreibt jeden Wert, den ein Aufrufer selbst schickt.
    v_ip text := v_headers->>'cf-connecting-ip';
    v_hash text := case when v_ip is null then null else lb_hash((select pepper from lb_secret) || ':' || v_ip) end;
  begin
    delete from lb_signups where created_at < now() - interval '1 day';
    if v_hash is not null and (select count(*) from lb_signups where ip_hash = v_hash and created_at > now() - interval '1 hour') >= 5 then
      raise exception 'too_many';
    end if;
    if (select count(*) from lb_signups where created_at > now() - interval '1 hour') >= 200 then
      raise exception 'too_many';
    end if;
    insert into lb_signups (ip_hash) values (coalesce(v_hash, 'ohne-adresse'));
  end $$;
  
  -- Alte Fassungen ohne Altersbestätigung entfernen, sonst bleiben sie als zweite Variante aufrufbar.
  drop function if exists public.lb_register(text);
  drop function if exists public.acct_register(text);
  
  create or replace function public.lb_register(p_name text, p_age16 boolean default false) returns json
  language plpgsql volatile security definer set search_path = public, extensions as $$
  declare
    v_secret text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
    v_id uuid;
  begin
    if p_age16 is not true then raise exception 'age_required'; end if;
    if not lb_valid_name(p_name) then raise exception 'name_invalid'; end if;
    perform lb_rate_check();
    begin
      insert into lb_players (secret_hash, name, age_confirmed_at) values (lb_hash(v_secret), p_name, now()) returning id into v_id;
    exception when unique_violation then
      raise exception 'name_taken';
    end;
    return json_build_object('id', v_id, 'secret', v_secret);
  end $$;
  
  create or replace function public.acct_register(p_name text, p_age16 boolean default false) returns json
  language plpgsql volatile security definer set search_path = public, extensions as $$
  declare
    v_secret text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
    v_id uuid;
  begin
    if auth.uid() is null then raise exception 'not_signed_in'; end if;
    if p_age16 is not true then raise exception 'age_required'; end if;
    if exists (select 1 from lb_players where user_id = auth.uid()) then raise exception 'already_has_player'; end if;
    if not lb_valid_name(p_name) then raise exception 'name_invalid'; end if;
    perform lb_rate_check();
    begin
      insert into lb_players (secret_hash, name, user_id, age_confirmed_at) values (lb_hash(v_secret), p_name, auth.uid(), now()) returning id into v_id;
    exception when unique_violation then
      if exists (select 1 from lb_players where user_id = auth.uid()) then raise exception 'already_has_player'; end if;
      raise exception 'name_taken';
    end;
    return json_build_object('id', v_id, 'secret', v_secret);
  end $$;
  
  -- Wer schon vor dieser Änderung in der Rangliste war: Alter nachträglich bestätigen.
  create or replace function public.lb_confirm_age(p_id uuid, p_secret text) returns void
  language plpgsql volatile security definer set search_path = public, extensions as $$
  begin
    perform lb_auth(p_id, p_secret);
    update lb_players set age_confirmed_at = coalesce(age_confirmed_at, now()) where id = p_id;
  end $$;
  
  -- Zweite Liste (20.12.2026): insgesamt gesammelte Blitze. Die App meldet ihre Gesamtsumme; sie steigt nur.
  -- Schutz gegen Fantasiewerte: höchstens 100 000 Blitze je Tag seit dem Start der Blitze (13.12.2026)
  -- (eine Karte bringt höchstens 89, Truhe und Geschenk je bis 200).
  alter table public.lb_players add column if not exists total_blitze int not null default 0;
  
  create or replace function public.lb_report_blitze(p_id uuid, p_secret text, p_total int) returns int
  language plpgsql volatile security definer set search_path = public, extensions as $$
  declare v int;
  begin
    perform lb_auth(p_id, p_secret);
    if p_total is null or p_total < 0 or p_total > 100000 * (current_date - date '2026-12-13' + 1) then
      raise exception 'blitze_out_of_range';
    end if;
    update lb_players set total_blitze = greatest(total_blitze, p_total) where id = p_id returning total_blitze into v;
    return v;
  end $$;
  
  -- Rangliste: ausgeblendete und noch nicht bestätigte Spieler sehen nur sich selbst –
  -- und nur mit ihrer Geheimkennung, damit niemand mit einer fremden ID deren Zeile abrufen kann.
  -- p_sort = 'blitze': nach gesammelten Blitzen; sonst nach Karten in Folge. Die alte App ruft ohne p_sort auf.
  -- Nur eine Fassung darf bestehen, sonst ist der Aufruf mit drei Werten nicht mehr eindeutig.
  drop function if exists public.lb_top(int, uuid);
  drop function if exists public.lb_top(int, uuid, text);
  drop function if exists public.lb_top(int, uuid, text, text);
  create function public.lb_top(p_limit int, p_id uuid default null, p_secret text default null, p_sort text default 'combo')
  returns table (rank int, name text, combo int, streak int, me boolean, id uuid, blitze int)
  language sql stable security definer set search_path = public, extensions as $$
    with s as (
      select p.id, p.name, p.best_combo, p.total_blitze, lb_streak(p.id) as streak, p.created_at,
             coalesce(p.id = p_id and p.secret_hash = lb_hash(p_secret), false) as mine
      from lb_players p
      where (not p.hidden and p.age_confirmed_at is not null) or (p.id = p_id and p.secret_hash = lb_hash(p_secret))
    ), r as (
      select s.*, (case when p_sort = 'blitze'
        then rank() over (order by s.total_blitze desc, s.best_combo desc, s.created_at asc)
        else rank() over (order by s.best_combo desc, s.streak desc, s.created_at asc) end)::int as rk from s
    )
    select r.rk, r.name, r.best_combo, r.streak, r.mine, r.id, r.total_blitze
    from r
    where r.rk <= least(greatest(coalesce(p_limit, 10), 1), 100) or r.mine
    order by r.rk, r.name
  $$;
  
  revoke all on function public.lb_rate_check(), public.lb_register(text, boolean), public.acct_register(text, boolean),
    public.lb_confirm_age(uuid, text), public.lb_top(int, uuid, text, text), public.lb_report_blitze(uuid, text, int) from public, anon, authenticated;
  grant execute on function public.lb_register(text, boolean), public.lb_confirm_age(uuid, text), public.lb_top(int, uuid, text, text),
    public.lb_report_blitze(uuid, text, int) to anon, authenticated;
  grant execute on function public.acct_register(text, boolean) to authenticated;
  
  commit;
  
  -- Die Schnittstelle sofort über die geänderten Funktionen informieren.
  notify pgrst, 'reload schema';
  
  -- Prüfung von Hand (muss mit „age_required“ scheitern):
  -- select public.lb_register('Testname');
