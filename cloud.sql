-- Chạy một lần trong Supabase: SQL Editor → Run.
-- Dự án đang dùng: pqildlchryzifdtyzntu

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.market_pack (
  id text primary key,
  body jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.market_teachers (
  email text primary key
);

alter table public.market_pack enable row level security;
alter table public.market_teachers enable row level security;

grant select, insert, update, delete on public.market_pack to authenticated;
grant select on public.market_teachers to authenticated;

drop policy if exists "market pack read" on public.market_pack;
create policy "market pack read" on public.market_pack
  for select to authenticated using (true);

drop policy if exists "market pack write" on public.market_pack;
create policy "market pack write" on public.market_pack
  for all to authenticated
  using (exists (
    select 1 from public.market_teachers t
    where lower(t.email) = lower(auth.jwt() ->> 'email')
  ))
  with check (exists (
    select 1 from public.market_teachers t
    where lower(t.email) = lower(auth.jwt() ->> 'email')
  ));

drop policy if exists "market teacher self" on public.market_teachers;
create policy "market teacher self" on public.market_teachers
  for select to authenticated
  using (lower(email) = lower(auth.jwt() ->> 'email'));

create or replace function public.claim_market_teacher()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  em text := lower(auth.jwt() ->> 'email');
begin
  if em is null or em = '' then
    return false;
  end if;
  if exists (select 1 from public.market_teachers) then
    return exists (select 1 from public.market_teachers where lower(email) = em);
  end if;
  insert into public.market_teachers(email) values (em);
  return true;
end;
$$;

revoke all on function public.claim_market_teacher() from public;
grant execute on function public.claim_market_teacher() to authenticated;

-- ============================================================
-- Multiplayer, Tài khoản, Chat riêng & Trí nhớ NPC (GitHub Pages / Static)
-- ============================================================

create table if not exists public.market_players (
  account text primary key,
  name text not null,
  actor text not null,
  pass_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.market_sessions (
  token text primary key,
  account text not null references public.market_players(account) on delete cascade,
  exp_at timestamptz not null
);

create table if not exists public.market_presence (
  account text primary key references public.market_players(account) on delete cascade,
  actor text not null,
  x double precision not null,
  y double precision not null,
  dir text not null,
  place text not null default 'market',
  updated_at timestamptz not null default now()
);

alter table public.market_presence add column if not exists place text not null default 'market';

create table if not exists public.market_chat (
  id text primary key,
  account text not null,
  name text not null,
  text text not null,
  at_ms bigint not null
);

create index if not exists market_chat_at_idx on public.market_chat (at_ms desc);

create table if not exists public.market_dms (
  id text primary key,
  pair text not null,
  from_acc text not null,
  from_name text not null,
  to_acc text not null,
  to_name text not null,
  text text not null,
  at_ms bigint not null
);

create index if not exists market_dms_pair_idx on public.market_dms (pair, at_ms desc);
create index if not exists market_dms_from_idx on public.market_dms (from_acc, at_ms);
create index if not exists market_dms_to_idx on public.market_dms (to_acc, at_ms);

create table if not exists public.market_dm_read (
  account text not null,
  peer text not null,
  read_at bigint not null,
  primary key (account, peer)
);

create table if not exists public.market_npc_memory (
  account text primary key references public.market_players(account) on delete cascade,
  memory jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.market_train_logs (
  id bigint generated always as identity primary key,
  npc text not null,
  q text not null,
  a text not null,
  at_ms bigint not null
);

create index if not exists market_train_logs_npc_idx on public.market_train_logs (npc, at_ms desc);

alter table public.market_players enable row level security;
alter table public.market_sessions enable row level security;
alter table public.market_presence enable row level security;
alter table public.market_chat enable row level security;
alter table public.market_dms enable row level security;
alter table public.market_dm_read enable row level security;
alter table public.market_npc_memory enable row level security;
alter table public.market_train_logs enable row level security;

create or replace function public.market_auth(
  p_action text,
  p_username text default '',
  p_password text default '',
  p_actor text default '',
  p_token text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_name text := btrim(coalesce(p_username, ''));
  v_acc text := lower(v_name);
  v_actor text := left(btrim(regexp_replace(coalesce(p_actor, ''), '\s+', ' ', 'g')), 12);
  v_pass text := coalesce(p_password, '');
  v_tok text := btrim(coalesce(p_token, ''));
  v_player record;
  v_sess record;
  v_new_tok text;
begin
  if p_action = 'session' then
    if v_tok !~ '^[a-f0-9]{64}$' then
      return jsonb_build_object('error', 'Hết phiên. Hãy đăng nhập lại.');
    end if;
    select s.token, s.exp_at, p.name, p.actor
    into v_sess
    from public.market_sessions s
    join public.market_players p on p.account = s.account
    where s.token = v_tok;

    if not found or v_sess.exp_at < clock_timestamp() then
      delete from public.market_sessions where token = v_tok;
      return jsonb_build_object('error', 'Hết phiên. Hãy đăng nhập lại.');
    end if;
    return jsonb_build_object('name', v_sess.name, 'actor', v_sess.actor, 'token', v_sess.token);
  end if;

  if p_action = 'logout' then
    if v_tok ~ '^[a-f0-9]{64}$' then
      delete from public.market_presence
      where account = (select account from public.market_sessions where token = v_tok);
      delete from public.market_sessions where token = v_tok;
    end if;
    return jsonb_build_object('ok', true);
  end if;

  if char_length(v_name) < 2 or char_length(v_name) > 24 or v_name ~ '[\s:/\\]' then
    return jsonb_build_object('error', 'Tài khoản từ 2 đến 24 ký tự, không có dấu cách.');
  end if;
  if char_length(v_pass) < 6 or char_length(v_pass) > 72 then
    return jsonb_build_object('error', 'Mật khẩu ít nhất 6 ký tự.');
  end if;

  if p_action = 'register' then
    if char_length(v_actor) < 1 or char_length(v_actor) > 12 then
      return jsonb_build_object('error', 'Tên nhân vật từ 1 đến 12 ký tự.');
    end if;
    if exists (select 1 from public.market_players where account = v_acc) then
      return jsonb_build_object('error', 'Tài khoản này đã có. Hãy đăng nhập.');
    end if;
    insert into public.market_players(account, name, actor, pass_hash)
    values (v_acc, v_name, v_actor, extensions.crypt(v_pass, extensions.gen_salt('bf', 8)));

    v_new_tok := encode(extensions.gen_random_bytes(32), 'hex');
    insert into public.market_sessions(token, account, exp_at)
    values (v_new_tok, v_acc, clock_timestamp() + interval '30 days');
    return jsonb_build_object('name', v_name, 'actor', v_actor, 'token', v_new_tok);
  end if;

  if p_action = 'login' then
    select account, name, actor, pass_hash
    into v_player
    from public.market_players
    where account = v_acc;

    if not found or v_player.pass_hash <> extensions.crypt(v_pass, v_player.pass_hash) then
      return jsonb_build_object('error', 'Sai tài khoản hoặc mật khẩu.');
    end if;

    delete from public.market_sessions where exp_at < clock_timestamp();
    v_new_tok := encode(extensions.gen_random_bytes(32), 'hex');
    insert into public.market_sessions(token, account, exp_at)
    values (v_new_tok, v_player.account, clock_timestamp() + interval '30 days');
    return jsonb_build_object('name', v_player.name, 'actor', v_player.actor, 'token', v_new_tok);
  end if;

  return jsonb_build_object('error', 'Không rõ yêu cầu.');
end;
$$;

create or replace function public.market_room(
  p_token text,
  p_action text default 'here',
  p_payload jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_tok text := btrim(coalesce(p_token, ''));
  v_user record;
  v_acc text;
  v_actor text;
  v_now bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
  v_text text;
  v_to text;
  v_to_row record;
  v_pair text;
  v_id text;
  v_dir text;
  v_place text;
  v_x double precision;
  v_y double precision;
  v_read_at bigint;
  v_others jsonb;
  v_chat jsonb;
  v_dms jsonb;
  v_dm_read jsonb;
  v_people jsonb;
  v_mem jsonb;
  v_ans text;
  v_examples jsonb;
begin
  if v_tok !~ '^[a-f0-9]{64}$' then
    return jsonb_build_object('error', 'Hết phiên.', 'code', 401);
  end if;

  select p.account, p.name, p.actor, s.exp_at
  into v_user
  from public.market_sessions s
  join public.market_players p on p.account = s.account
  where s.token = v_tok;

  if not found or v_user.exp_at < clock_timestamp() then
    return jsonb_build_object('error', 'Hết phiên.', 'code', 401);
  end if;

  v_acc := v_user.account;
  v_actor := left(coalesce(nullif(v_user.actor, ''), v_user.name), 12);

  if p_action = 'leave' then
    delete from public.market_presence where account = v_acc;
    return jsonb_build_object('others', '[]'::jsonb);
  end if;

  if p_action = 'say' then
    v_text := left(btrim(regexp_replace(coalesce(p_payload->>'text', ''), '[\x00-\x1f]+', '', 'g')), 80);
    v_text := btrim(regexp_replace(v_text, '\s+', ' ', 'g'));
    if v_text = '' then
      return jsonb_build_object('error', 'Hãy viết một câu.');
    end if;
    v_id := 'chat:' || v_now::text || '-' || encode(extensions.gen_random_bytes(4), 'hex');
    insert into public.market_chat(id, account, name, text, at_ms)
    values (v_id, v_acc, v_actor, v_text, v_now);

    delete from public.market_chat
    where at_ms < v_now - 7200000
       or id not in (select id from public.market_chat order by at_ms desc limit 40);

    return jsonb_build_object(
      'mine', jsonb_build_object('id', v_id, 'account', v_acc, 'name', v_actor, 'text', v_text, 'at', v_now)
    );
  end if;

  if p_action = 'dm' then
    v_to := lower(btrim(coalesce(p_payload->>'to', '')));
    if v_to = '' or v_to = v_acc then
      return jsonb_build_object('error', 'Người nhận không hợp lệ.');
    end if;
    select account, name, actor into v_to_row from public.market_players where account = v_to;
    if not found then
      return jsonb_build_object('error', 'Không tìm thấy người nhận.');
    end if;
    v_text := left(btrim(regexp_replace(coalesce(p_payload->>'text', ''), '[\x00-\x1f]+', '', 'g')), 80);
    v_text := btrim(regexp_replace(v_text, '\s+', ' ', 'g'));
    if v_text = '' then
      return jsonb_build_object('error', 'Hãy viết một câu.');
    end if;

    v_pair := case when v_acc < v_to then v_acc || ':' || v_to else v_to || ':' || v_acc end;
    v_id := 'dm:' || v_pair || ':' || v_now::text || '-' || encode(extensions.gen_random_bytes(4), 'hex');
    insert into public.market_dms(id, pair, from_acc, from_name, to_acc, to_name, text, at_ms)
    values (
      v_id, v_pair, v_acc, v_actor, v_to,
      left(coalesce(nullif(v_to_row.actor, ''), v_to_row.name), 12),
      v_text, v_now
    );

    delete from public.market_dms
    where at_ms < v_now - 86400000
       or (pair = v_pair and id not in (select id from public.market_dms where pair = v_pair order by at_ms desc limit 40));

    insert into public.market_dm_read(account, peer, read_at)
    values (v_acc, v_to, v_now)
    on conflict (account, peer) do update
      set read_at = greatest(public.market_dm_read.read_at, excluded.read_at);

    select coalesce(jsonb_object_agg(peer, read_at), '{}'::jsonb)
    into v_dm_read from public.market_dm_read where account = v_acc;

    return jsonb_build_object(
      'dm', jsonb_build_object(
        'id', v_id, 'from', v_acc, 'fromName', v_actor,
        'to', v_to, 'toName', left(coalesce(nullif(v_to_row.actor, ''), v_to_row.name), 12),
        'text', v_text, 'at', v_now
      ),
      'dmRead', v_dm_read
    );
  end if;

  if p_action = 'read' then
    v_to := lower(btrim(coalesce(p_payload->>'peer', '')));
    if v_to = '' then
      return jsonb_build_object('error', 'Người nhận không hợp lệ.');
    end if;
    v_read_at := least(v_now, greatest(0, coalesce((p_payload->>'at')::bigint, v_now)));
    insert into public.market_dm_read(account, peer, read_at)
    values (v_acc, v_to, v_read_at)
    on conflict (account, peer) do update
      set read_at = greatest(public.market_dm_read.read_at, excluded.read_at);

    select coalesce(jsonb_object_agg(peer, read_at), '{}'::jsonb)
    into v_dm_read from public.market_dm_read where account = v_acc;
    return jsonb_build_object('dmRead', v_dm_read);
  end if;

  if p_action = 'people' then
    select coalesce(jsonb_agg(jsonb_build_object('account', account, 'name', left(actor, 12)) order by actor asc), '[]'::jsonb)
    into v_people
    from public.market_players
    where account <> v_acc;
    return jsonb_build_object('people', v_people);
  end if;

  if p_action = 'npc_load' then
    select memory into v_mem from public.market_npc_memory where account = v_acc;
    return jsonb_build_object('memory', v_mem);
  end if;

  if p_action = 'npc_save' then
    insert into public.market_npc_memory(account, memory, updated_at)
    values (v_acc, coalesce(p_payload->'memory', '{}'::jsonb), clock_timestamp())
    on conflict (account) do update
      set memory = excluded.memory, updated_at = clock_timestamp();
    return jsonb_build_object('ok', true);
  end if;

  if p_action = 'npc_clear' then
    delete from public.market_npc_memory where account = v_acc;
    return jsonb_build_object('ok', true);
  end if;

  if p_action = 'train_log' then
    v_id := lower(left(regexp_replace(coalesce(p_payload->>'npc', ''), '[^a-z0-9_-]', '', 'g'), 24));
    v_text := left(btrim(regexp_replace(coalesce(p_payload->>'q', ''), '[\x00-\x1f]+', '', 'g')), 200);
    v_text := btrim(regexp_replace(v_text, '\s+', ' ', 'g'));
    v_ans := left(btrim(regexp_replace(coalesce(p_payload->>'a', ''), '[\x00-\x1f]+', '', 'g')), 300);
    v_ans := btrim(regexp_replace(v_ans, '\s+', ' ', 'g'));
    if v_id <> '' and v_text <> '' and v_ans <> '' then
      insert into public.market_train_logs(npc, q, a, at_ms)
      values (v_id, v_text, v_ans, v_now);
      delete from public.market_train_logs where at_ms < v_now - 2592000000;
    end if;
    return jsonb_build_object('ok', true);
  end if;

  if p_action = 'train_examples' then
    v_id := lower(left(regexp_replace(coalesce(p_payload->>'npc', ''), '[^a-z0-9_-]', '', 'g'), 24));
    select coalesce(jsonb_agg(jsonb_build_object('q', q, 'a', a)), '[]'::jsonb)
    into v_examples
    from (
      select q, a from public.market_train_logs
      where (v_id = '' or npc = v_id)
        and at_ms >= v_now - 2592000000
      order by random()
      limit 40
    ) t;
    return jsonb_build_object('examples', v_examples);
  end if;

  -- default: 'here'
  v_x := least(22 * 48, greatest(0, coalesce((p_payload->>'x')::double precision, 11 * 48)));
  v_y := least(15 * 48, greatest(0, coalesce((p_payload->>'y')::double precision, 14 * 48)));
  v_dir := coalesce(p_payload->>'dir', 'down');
  if v_dir not in ('up', 'down', 'left', 'right') then v_dir := 'down'; end if;
  v_place := lower(left(regexp_replace(coalesce(p_payload->>'place', 'market'), '[^a-z0-9_-]', '', 'g'), 24));
  if v_place = '' then v_place := 'market'; end if;

  insert into public.market_presence(account, actor, x, y, dir, place, updated_at)
  values (v_acc, v_actor, v_x, v_y, v_dir, v_place, clock_timestamp())
  on conflict (account) do update
    set actor = excluded.actor, x = excluded.x, y = excluded.y, dir = excluded.dir, place = excluded.place, updated_at = clock_timestamp();

  delete from public.market_presence where updated_at < clock_timestamp() - interval '12 seconds';

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', 'here:' || p.account,
    'account', p.account,
    'name', p.actor,
    'x', p.x,
    'y', p.y,
    'dir', p.dir,
    'place', p.place
  )), '[]'::jsonb)
  into v_others
  from public.market_presence p
  where p.account <> v_acc
    and p.place = v_place
    and p.updated_at >= clock_timestamp() - interval '12 seconds';

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', c.id,
    'account', c.account,
    'name', c.name,
    'text', c.text,
    'at', c.at_ms
  ) order by c.at_ms asc), '[]'::jsonb)
  into v_chat
  from public.market_chat c
  where c.at_ms >= v_now - 7200000;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', d.id,
    'from', d.from_acc,
    'fromName', d.from_name,
    'to', d.to_acc,
    'toName', d.to_name,
    'text', d.text,
    'at', d.at_ms
  ) order by d.at_ms asc), '[]'::jsonb)
  into v_dms
  from public.market_dms d
  where (d.from_acc = v_acc or d.to_acc = v_acc)
    and d.at_ms >= v_now - 86400000;

  select coalesce(jsonb_object_agg(peer, read_at), '{}'::jsonb)
  into v_dm_read
  from public.market_dm_read
  where account = v_acc;

  return jsonb_build_object('others', v_others, 'chat', v_chat, 'dms', v_dms, 'dmRead', v_dm_read);
end;
$$;

revoke all on function public.market_auth(text, text, text, text, text) from public;
grant execute on function public.market_auth(text, text, text, text, text) to anon, authenticated;

revoke all on function public.market_room(text, text, jsonb) from public;
grant execute on function public.market_room(text, text, jsonb) to anon, authenticated;
