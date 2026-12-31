-- Team chat (Dr. Dorsey, Dec 31 2026): teammates reach each other from their own dashboards.
-- One room per company, plus private messages between two people who share a company, and with Dr. Dorsey.
-- Browsers never touch these tables. The team-chat edge function (teammates) and Dorsey Command (owner login) call the
-- functions below, and every read and save is limited to the rooms that person is in.
create table if not exists public.team_chat_messages (
  id bigint generated always as identity primary key,
  room text not null check (char_length(room) between 4 and 100),
  sender text not null,
  body text not null check (char_length(body) between 1 and 2000),
  client_key text not null,
  created_at timestamptz not null default now(),
  removed_at timestamptz,
  removed_by text,
  unique (sender, client_key)
);
create index if not exists team_chat_messages_room on public.team_chat_messages (room, id desc);
create table if not exists public.team_chat_reads (
  member text not null, room text not null, last_id bigint not null default 0, read_at timestamptz not null default now(),
  primary key (member, room)
);
-- Which dashboard links were checked with the website lately. Only a fingerprint of the link is kept.
create table if not exists public.team_chat_access (
  page_id text primary key, print text not null, is_owner boolean not null default false, checked_at timestamptz not null default now()
);
alter table public.team_chat_messages enable row level security;
alter table public.team_chat_reads enable row level security;
alter table public.team_chat_access enable row level security;
revoke all on public.team_chat_messages, public.team_chat_reads, public.team_chat_access from anon, authenticated;

-- The companies one person is on right now (all of them for Dr. Dorsey).
create or replace function private.team_chat_companies(me text) returns table (k text, name text)
language sql stable security definer set search_path to '' as $$
  select c.company_key, c.name from public.kollective_companies c where me = 'owner'
  union
  select c.company_key, c.name from public.kollective_pages p
    cross join lateral jsonb_array_elements(p.companies) s
    join public.kollective_companies c on c.company_key = s->>0
  where me <> 'owner' and p.page_id = me and p.closed_at is null
    and not exists (select 1 from public.kollective_live l cross join lateral jsonb_each(coalesce(l.data->'pair', '{}')) x
      where x.value->>'p' = me and c.company_id = case x.value->>'v' when 'a' then x.value->>'b' when 'b' then x.value->>'a' end)
$$;
create or replace function private.team_chat_people(me text) returns table (id text, name text, cos jsonb)
language sql stable security definer set search_path to '' as $$
  with mine as (select k from private.team_chat_companies(me)),
  t as (select coalesce((select is_test from public.kollective_pages where page_id = me), false) as test)
  select p.page_id, p.person, jsonb_agg(c.k order by c.k)
  from public.kollective_pages p cross join t cross join lateral private.team_chat_companies(p.page_id) c
  where p.closed_at is null and p.page_id <> me and p.is_test = t.test and c.k in (select k from mine)
  group by 1, 2
$$;
create or replace function private.team_chat_dm(a text, b text) returns text language sql immutable set search_path to '' as
$$ select 'dm:' || least(a collate "C", b collate "C") || ':' || greatest(a collate "C", b collate "C") $$;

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
    return out;
  end if;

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

-- What the edge function calls. p_link is an older team page link; p_id and p_print belong to a /my/ page. A /my/ page has
-- to have been checked with the website in the last 6 hours, otherwise the answer is "check" and nothing is read.
create or replace function public.team_chat_v1(p_link text, p_id text, p_print text, p_action text, p_data jsonb default '{}', p_only text default null) returns jsonb
language plpgsql volatile security definer set search_path to '' as $$
declare who text; out jsonb;
begin
  if p_link is not null then
    select p.page_id into who from public.team_page_links l join public.kollective_pages p on p.person_key = l.person_key and p.closed_at is null where l.token = p_link and l.revoked_at is null;
    if who is null then return jsonb_build_object('ok', false, 'code', 'none', 'error', 'Chat isn''t open on this link yet. Ask Dr. Dorsey for your newest dashboard link.'); end if;
  else
    select case when a.is_owner then 'owner' else a.page_id end into who from public.team_chat_access a where a.page_id = p_id and a.print = p_print and a.checked_at > now() - interval '6 hours';
    if who is null then return jsonb_build_object('ok', false, 'code', 'check'); end if;
  end if;
  out := public.team_chat_do(who, p_action, coalesce(p_data, '{}'));
  -- The S.O.S. site only shows S.O.S.: its own room, and people on S.O.S.
  if p_only is not null and p_action = 'home' and out ? 'rooms' then
    out := out || (select jsonb_build_object('rooms', coalesce(jsonb_agg(x), '[]'), 'unread', coalesce(sum((x->>'unread')::int), 0)) from jsonb_array_elements(out->'rooms') x where x->>'key' = p_only or x->'cos' ? p_only or x->>'pid' = 'owner');
  end if;
  return out;
end $$;
create or replace function public.team_chat_trust(p_id text, p_print text, p_owner boolean) returns void
language sql volatile security definer set search_path to '' as $$
  insert into public.team_chat_access (page_id, print, is_owner) values (p_id, p_print, p_owner)
  on conflict (page_id) do update set print = excluded.print, is_owner = excluded.is_owner, checked_at = now()
$$;
revoke all on function private.team_chat_companies(text), private.team_chat_people(text), private.team_chat_dm(text, text), public.team_chat_do(text, text, jsonb),
  public.team_chat_v1(text, text, text, text, jsonb, text), public.team_chat_trust(text, text, boolean) from public, anon, authenticated;
grant execute on function public.team_chat_do(text, text, jsonb), public.team_chat_v1(text, text, text, text, jsonb, text), public.team_chat_trust(text, text, boolean) to service_role;
