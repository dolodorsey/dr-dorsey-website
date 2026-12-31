-- Text alerts for team chat (Dr. Dorsey, Dec 31 2026: "yes").
-- When someone has had a chat message waiting for 10 minutes, they get one text from the 4292 line saying so.
-- The text never holds the message or a dashboard link. Limits: one text per person every 4 hours, 9 AM to 9 PM Eastern,
-- 75 a day in all, 40 seconds apart, and once a day for anyone who has let three go by without opening chat.
-- Texts go into text_sends, which the iMac on that line already checks. A teammate can turn theirs off or use another
-- number in Chat; Dr. Dorsey can turn them all off in Team chat.
create table if not exists public.team_chat_text_settings (id int primary key default 1 check (id = 1), is_on boolean not null default true, line text, since timestamptz not null default now(), updated_at timestamptz not null default now());
insert into public.team_chat_text_settings (id) values (1) on conflict do nothing;
create table if not exists public.team_chat_texts (
  member text primary key, is_on boolean not null default true, phone text check (phone ~ '^[2-9][0-9]{9}$'),
  last_id bigint not null default 0, last_at timestamptz, send_id uuid, prev_id bigint not null default 0, prev_at timestamptz,
  in_row int not null default 0, fails int not null default 0, updated_at timestamptz not null default now());
alter table public.team_chat_text_settings enable row level security;
alter table public.team_chat_texts enable row level security;
revoke all on public.team_chat_text_settings, public.team_chat_texts from anon, authenticated;

create or replace function private.team_chat_ten(p text) returns text language sql immutable set search_path to '' as
$$ select case when x ~ '^1?[2-9][0-9]{9}$' then right(x, 10) end from (select regexp_replace(coalesce(p, ''), '[^0-9]', '', 'g') as x) q $$;

-- Someone's number: the one they typed in Chat, else the one Dr. Dorsey confirmed on Team, else his contacts when the
-- team record has the same number. Unconfirmed matches are never texted, and neither is anyone who said stop.
create or replace function private.team_chat_phone(me text) returns text language sql stable security definer set search_path to '' as $$
  select n from (select coalesce(t.phone, case when k.status = 'ok' then private.team_chat_ten(k.phone) end,
      case when private.team_chat_ten(k.phone) = private.team_chat_ten(m.phone) then private.team_chat_ten(k.phone) end) as n
    from public.kollective_pages p left join public.team_chat_texts t on t.member = p.page_id
      left join public.kollective_contacts k on lower(k.person) = lower(p.person)
      left join lateral (select x.phone from public.team_command_members x where lower(x.person_name) = lower(p.person) and x.active and x.phone is not null limit 1) m on true
    where p.page_id = me and p.closed_at is null and not p.is_test limit 1) q
  where n is not null and not exists (select 1 from public.contact_never c where c.phone10 = n)
    and not exists (select 1 from public.sms_suppression s where right(regexp_replace(s.phone_e164, '[^0-9]', '', 'g'), 10) = n)
$$;

-- What Chat shows. A teammate sees only their own setting and the last four digits.
create or replace function private.team_chat_text_state(me text) returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare s boolean; ln text; x record; ph text;
begin
  select is_on, line into s, ln from public.team_chat_text_settings where id = 1;
  if me = 'owner' then
    return (select jsonb_build_object('on', s, 'line', ln, 'all', count(*), 'can', count(*) filter (where n is not null and on_ and fails < 2),
        'need', coalesce(jsonb_agg(person order by lower(person)) filter (where n is null), '[]'), 'off', coalesce(jsonb_agg(person order by lower(person)) filter (where n is not null and not on_), '[]'),
        'bad', coalesce(jsonb_agg(person order by lower(person)) filter (where n is not null and on_ and fails >= 2), '[]'))
      from (select p.person, private.team_chat_phone(p.page_id) as n, coalesce(t.is_on, true) as on_, coalesce(t.fails, 0) as fails
        from public.kollective_pages p left join public.team_chat_texts t on t.member = p.page_id where p.closed_at is null and not p.is_test) q);
  end if;
  if not s or not exists (select 1 from public.kollective_pages where page_id = me and closed_at is null and not is_test) then return null; end if;
  select * into x from public.team_chat_texts where member = me; ph := private.team_chat_phone(me);
  return jsonb_strip_nulls(jsonb_build_object('on', coalesce(x.is_on, true), 'end', right(ph, 4), 'bad', case when ph is not null and coalesce(x.fails, 0) >= 2 then true end));
end $$;

create or replace function private.team_chat_text_set(me text, d jsonb) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare n text; o boolean := case d->>'on' when 'true' then true when 'false' then false end;
begin
  if me = 'owner' then
    if o is not null then update public.team_chat_text_settings set is_on = o, since = case when o and not is_on then now() else since end, updated_at = now() where id = 1; end if;
  else
    if private.team_chat_text_state(me) is null then return jsonb_build_object('ok', false, 'error', 'Texts aren''t on for this page.'); end if;
    if d ? 'phone' then
      n := private.team_chat_ten(d->>'phone');
      if n is null then return jsonb_build_object('ok', false, 'error', 'Type a 10-digit phone number.'); end if;
      if exists (select 1 from public.contact_never c where c.phone10 = n) or exists (select 1 from public.sms_suppression s where right(regexp_replace(s.phone_e164, '[^0-9]', '', 'g'), 10) = n) then
        return jsonb_build_object('ok', false, 'error', 'That number asked not to get texts. Use another one.'); end if;
      o := true;
    end if;
    insert into public.team_chat_texts as t (member, is_on, phone) values (me, coalesce(o, true), n)
      on conflict (member) do update set is_on = coalesce(o, t.is_on), phone = coalesce(n, t.phone), fails = case when n is not null then 0 else t.fails end, updated_at = now();
  end if;
  return jsonb_build_object('ok', true, 'texts', private.team_chat_text_state(me));
end $$;

-- Runs every 5 minutes.
create or replace function private.team_chat_text_tick(p_now timestamptz default now()) returns jsonb language plpgsql volatile security definer set search_path to '' as $$
declare s public.team_chat_text_settings; c record; r record; sid uuid; slot timestamptz; made int := 0; pulled int := 0; room_left int; msg text; h int := extract(hour from p_now at time zone 'America/New_York');
begin
  if not pg_try_advisory_xact_lock(731226) then return jsonb_build_object('busy', true); end if;
  select * into s from public.team_chat_text_settings where id = 1;

  -- 1. What happened to the last ones.
  for r in select t.member, x.status from public.team_chat_texts t join public.text_sends x on x.id = t.send_id where x.status in ('sent', 'failed', 'cancelled') loop
    update public.team_chat_texts set send_id = null, fails = case r.status when 'sent' then 0 when 'failed' then fails + 1 else fails end, updated_at = now() where member = r.member;
  end loop;

  -- 2. Take back any that haven't left yet and shouldn't: read already, turned off, page closed, too old, or outside the hours.
  for r in select t.member, t.send_id, coalesce(t.is_on, true) as on_, x.created_at as made_at,
      exists (select 1 from public.team_chat_reads z where z.member = t.member and z.read_at > x.created_at) as opened, private.team_chat_phone(t.member) as n, x.to_phone
      from public.team_chat_texts t join public.text_sends x on x.id = t.send_id where x.status = 'queued' loop
    continue when s.is_on and r.on_ and r.n is not null and '+1' || r.n = r.to_phone and not r.opened and h between 9 and 20 and r.made_at > p_now - interval '90 minutes';
    update public.text_sends set status = 'cancelled', error = 'Team chat: no longer needed', updated_at = now() where id = r.send_id and status = 'queued';
    if found then
      update public.team_chat_texts set send_id = null, last_at = prev_at, last_id = case when r.opened then last_id else prev_id end, in_row = greatest(in_row - 1, 0), updated_at = now() where member = r.member;
      pulled := pulled + 1;
    end if;
  end loop;

  if not s.is_on or h not between 9 and 20 then return jsonb_build_object('made', 0, 'pulled', pulled); end if;
  if not exists (select 1 from public.team_chat_messages where removed_at is null and created_at > greatest(p_now - interval '3 days', s.since)) then return jsonb_build_object('made', 0, 'pulled', pulled); end if;
  select 75 - count(*) into room_left from public.text_sends where campaign = 'team-chat' and status <> 'cancelled' and (created_at at time zone 'America/New_York')::date = (p_now at time zone 'America/New_York')::date;
  select greatest(p_now, max(send_after) + interval '40 seconds') into slot from public.text_sends where campaign = 'team-chat' and status in ('queued', 'sending');
  slot := coalesce(slot, p_now);

  -- 3. Who has something waiting.
  for c in
    with mem as materialized (select p.page_id, p.person, 'co:' || k.k as room, k.k from public.kollective_pages p cross join lateral private.team_chat_companies(p.page_id) k where p.closed_at is null and not p.is_test),
    msg as (select id, room, sender, created_at from public.team_chat_messages where removed_at is null and created_at > greatest(p_now - interval '3 days', s.since) and room not like 'test:%'),
    got as (
      select m.page_id as who, q.* from msg q join mem m on m.room = q.room where q.sender <> m.page_id
      union all
      select w.who, q.* from msg q cross join lateral (select case when split_part(q.room, ':', 2) = q.sender then split_part(q.room, ':', 3) else split_part(q.room, ':', 2) end as who) w
        where q.room like 'dm:%' and (q.sender = 'owner' or exists (select 1 from mem a join mem b on a.k = b.k where a.page_id = w.who and b.page_id = q.sender))),
    due as (
      select g.who, count(*) as n, max(g.id) as top, min(g.created_at) as first_at, bool_or(g.sender = 'owner') as boss, (array_agg(g.sender order by g.id desc))[1] as sender
      from got g left join public.team_chat_texts t on t.member = g.who left join public.team_chat_reads z on z.member = g.who and z.room = g.room
      where g.id > greatest(coalesce(z.last_id, 0), coalesce(t.last_id, 0)) group by g.who)
    select d.*, p.person, private.team_chat_phone(d.who) as phone, coalesce(t.in_row, 0) as in_row, t.last_at,
      case when d.sender = 'owner' then 'Dr. Dorsey' else (select person from public.kollective_pages where page_id = d.sender) end as from_name,
      coalesce((select max(read_at) from public.team_chat_reads where member = d.who) > t.last_at, false) as opened
    from due d join public.kollective_pages p on p.page_id = d.who and p.closed_at is null and not p.is_test left join public.team_chat_texts t on t.member = d.who
    where d.first_at <= p_now - interval '10 minutes' and coalesce(t.is_on, true) and coalesce(t.fails, 0) < 2 and t.send_id is null
    order by d.boss desc, d.first_at, d.who
  loop
    exit when room_left <= 0;
    continue when c.phone is null or c.last_at > p_now - case when c.in_row >= 3 and not c.opened then interval '24 hours' else interval '4 hours' end;
    exit when (slot at time zone 'America/New_York')::time >= time '20:58';
    msg := case when c.n = 1 then 'New message from ' || coalesce(c.from_name, 'a teammate') || ' in the team chat. Open your dashboard and tap Chat to read it.'
      else c.n || ' new messages in the team chat, the latest from ' || coalesce(c.from_name, 'a teammate') || '. Open your dashboard and tap Chat to read them.' end
      || case when c.last_at is null then ' You can turn these texts off there too.' else '' end;
    insert into public.text_sends (send_from, to_phone, to_name, message, entity, campaign, send_after, created_by, created_at)
      values ('4292', '+1' || c.phone, c.person, msg, 'Kollective', 'team-chat', slot, 'Team chat alerts', p_now) returning id into sid;
    insert into public.team_chat_texts as t (member, last_id, last_at, send_id, in_row) values (c.who, c.top, p_now, sid, 1)
      on conflict (member) do update set prev_id = t.last_id, prev_at = t.last_at, last_id = excluded.last_id, last_at = excluded.last_at, send_id = excluded.send_id, in_row = case when c.opened then 1 else t.in_row + 1 end, updated_at = now();
    slot := slot + interval '40 seconds'; made := made + 1; room_left := room_left - 1;
  end loop;
  return jsonb_build_object('made', made, 'pulled', pulled);
end $$;

create or replace function public.team_chat_do(me text, action text, d jsonb default '{}') returns jsonb
language plpgsql volatile security definer set search_path to '' as $$
declare
  v_test boolean := false; my_name text := 'Dr. Dorsey'; pre text := 'co:'; r text; other text; ok boolean := false;
  m record; n bigint; v_after bigint; t text; ck text; out jsonb; lim int := 50;
begin
  if me is null then return jsonb_build_object('ok', false, 'error', 'This link does not work.'); end if;
  if me <> 'owner' then
    select p.is_test, p.person into v_test, my_name from public.kollective_pages p where p.page_id = me and p.closed_at is null;
    if not found then return jsonb_build_object('ok', false, 'code', 'none', 'error', 'Chat isn''t open on this link yet. Ask Dr. Dorsey for your newest dashboard link.'); end if;
  end if;
  if v_test then pre := 'test:'; end if;

  if action in ('home', 'count') then
    with ppl as materialized (select * from private.team_chat_people(me)), rooms as (
      select pre || c.k as room, 'co' as kind, c.k as key, c.name, null::text as pid, null::jsonb as cos from private.team_chat_companies(me) c
      union all select private.team_chat_dm(me, p.id), 'dm', null, p.name, p.id, p.cos from ppl p
      union all select private.team_chat_dm(me, 'owner'), 'dm', null, 'Dr. Dorsey', 'owner', null where me <> 'owner' and not v_test
    ), x as (
      select rm.*, (select count(*) from public.team_chat_messages q where q.room = rm.room and q.sender <> me and q.removed_at is null
          and q.id > coalesce((select last_id from public.team_chat_reads z where z.member = me and z.room = rm.room), 0)) as unread,
        (select jsonb_build_object('id', q.id, 'at', q.created_at, 'mine', q.sender = me, 'text', left(q.body, 140),
            'name', case when q.sender = 'owner' then 'Dr. Dorsey' else (select person from public.kollective_pages where page_id = q.sender) end)
          from public.team_chat_messages q where q.room = rm.room and q.removed_at is null order by q.id desc limit 1) as last
      from rooms rm
    )
    select case when action = 'count' then jsonb_build_object('ok', true, 'unread', coalesce(sum(unread), 0))
      else jsonb_build_object('ok', true, 'me', me, 'name', my_name, 'unread', coalesce(sum(unread), 0), 'rooms', coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
        'room', room, 'kind', kind, 'key', key, 'name', name, 'pid', pid, 'cos', cos, 'unread', unread, 'last', last,
        'people', case when kind = 'co' then (select jsonb_agg(p.name order by lower(p.name)) from ppl p where p.cos ? x.key) end)) order by kind, lower(name)), '[]')) end
      into out from x;
    if action = 'home' then out := out || jsonb_build_object('texts', private.team_chat_text_state(me)); end if;
    return out;
  end if;

  if action = 'texts' then return private.team_chat_text_set(me, d); end if;

  if action = 'remove' then
    update public.team_chat_messages set removed_at = now(), removed_by = me
      where id = case when d->>'id' ~ '^\d{1,15}$' then (d->>'id')::bigint end and removed_at is null and sender = me returning id into n;
    if n is null then return jsonb_build_object('ok', false, 'error', 'You can only remove your own messages.'); end if;
    return jsonb_build_object('ok', true, 'id', n);
  end if;

  -- Everything else is about one room, and the person has to be in it.
  r := coalesce(d->>'room', '');
  if r like pre || '%' then ok := exists (select 1 from private.team_chat_companies(me) c where pre || c.k = r);
  elsif r ~ '^dm:[0-9a-z]+:[0-9a-z]+$' then
    other := case me when split_part(r, ':', 2) then split_part(r, ':', 3) when split_part(r, ':', 3) then split_part(r, ':', 2) end;
    ok := other is not null and r = private.team_chat_dm(me, other)
      and ((other = 'owner' and me <> 'owner' and not v_test) or exists (select 1 from private.team_chat_people(me) p where p.id = other));
  end if;
  if not ok then return jsonb_build_object('ok', false, 'code', 'room', 'error', 'You''re not in this chat.'); end if;

  if action = 'open' then
    v_after := case when d->>'after' ~ '^\d{1,15}$' then (d->>'after')::bigint end;
    n := case when d->>'before' ~ '^\d{1,15}$' then (d->>'before')::bigint end;
    if v_after is not null then lim := 200; end if;
    with w as (select q.* from public.team_chat_messages q where q.room = r and (v_after is null or q.id > v_after) and (n is null or q.id < n) order by case when v_after is null then -q.id else q.id end limit lim)
    select jsonb_build_object('ok', true, 'room', r, 'messages', coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', w.id, 'at', w.created_at, 'who', w.sender, 'mine', case when w.sender = me then true end,
        'name', case when w.sender = 'owner' then 'Dr. Dorsey' else (select person from public.kollective_pages where page_id = w.sender) end,
        'text', case when w.removed_at is null then w.body end, 'gone', case when w.removed_at is not null then true end)) order by w.id), '[]'),
      'more', v_after is null and count(*) = lim,
      'gone', (select coalesce(jsonb_agg(q.id), '[]') from public.team_chat_messages q where q.room = r and q.removed_at > now() - interval '10 minutes'))
      into out from w;
    if n is null then
      insert into public.team_chat_reads as z (member, room, last_id) select me, r, max(id) from public.team_chat_messages where room = r having max(id) is not null
        on conflict (member, room) do update set last_id = excluded.last_id, read_at = now() where z.last_id < excluded.last_id;
    end if;
    return out;
  end if;

  if action = 'send' then
    t := btrim(regexp_replace(replace(coalesce(d->>'text', ''), E'\r', ''), '[\x01-\x08\x0b-\x1f\x7f]', ' ', 'g'), E' \n\t');
    ck := coalesce(d->>'key', '');
    if t = '' then return jsonb_build_object('ok', false, 'error', 'Write a message first.'); end if;
    if char_length(t) > 2000 then return jsonb_build_object('ok', false, 'error', 'Keep it under 2,000 characters.'); end if;
    if ck !~ '^[0-9a-zA-Z-]{8,60}$' then return jsonb_build_object('ok', false, 'error', 'That didn''t send. Try again.'); end if;
    if (select count(*) from public.team_chat_messages where sender = me and created_at > now() - interval '1 minute') >= 30 then
      return jsonb_build_object('ok', false, 'error', 'That''s a lot of messages at once. Wait a minute.'); end if;
    insert into public.team_chat_messages (room, sender, body, client_key) values (r, me, t, ck) on conflict (sender, client_key) do nothing;
    select * into m from public.team_chat_messages where sender = me and client_key = ck;
    insert into public.team_chat_reads as z (member, room, last_id) values (me, m.room, m.id) on conflict (member, room) do update set last_id = greatest(z.last_id, excluded.last_id), read_at = now();
    return jsonb_build_object('ok', true, 'message', jsonb_build_object('id', m.id, 'at', m.created_at, 'who', me, 'mine', true, 'name', my_name, 'text', m.body));
  end if;
  return jsonb_build_object('ok', false, 'error', 'Unknown request.');
end $$;

revoke all on function private.team_chat_ten(text), private.team_chat_phone(text), private.team_chat_text_state(text), private.team_chat_text_set(text, jsonb), private.team_chat_text_tick(timestamptz),
  public.team_chat_do(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.team_chat_do(text, text, jsonb) to service_role;

select cron.schedule('team-chat-text-alerts', '*/5 * * * *', 'select private.team_chat_text_tick()');
