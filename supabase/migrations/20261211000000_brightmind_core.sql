-- Brightmind core schema
-- Families (parent accounts) own learner profiles. Learners meet at shared study tables.
-- Every chat message goes through a server-side safety check before it is stored.

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Parent profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  home_state text not null default 'MD',
  kid_pin_hash text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Learners (children). Only first name + grade are ever shown to other families.
-- ---------------------------------------------------------------------------
create table public.learners (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  grade text not null default 'Grade 7',
  traits jsonb not null default '{"adhd": false, "visual": true, "dyslexia": false, "kinesthetic": false}'::jsonb,
  avatar_color text not null default '#D96B43',
  created_at timestamptz not null default now()
);
create index learners_parent_idx on public.learners (parent_id);

-- ---------------------------------------------------------------------------
-- Study tables (one per campus building)
-- ---------------------------------------------------------------------------
create table public.study_tables (
  id text primary key,
  name text not null,
  subject text not null,
  prompt text not null,
  accent text not null
);

insert into public.study_tables (id, name, subject, prompt, accent) values
  ('workshop', 'The Workshop', 'Physics · Circuits',
   'Power the Habitat Dome and Rover Dock at full brightness. Why does series dim them?', '#D96B43'),
  ('greenhouse', 'The Greenhouse', 'Botany · Ecosystems',
   'Design a sealed jar ecosystem that survives a week. What has to cycle?', '#3E7C59'),
  ('observatory', 'The Observatory', 'Space Math · Ratios',
   'If Earth were a 2 cm marble, how far away and how big would the Moon be?', '#4F5BD5'),
  ('campfire', 'The Campfire Lounge', 'Reading · Debate',
   'Pick a claim from what you are reading. What evidence would change your mind?', '#E09F3E');

create table public.table_messages (
  id uuid primary key default gen_random_uuid(),
  table_id text not null references public.study_tables (id) on delete cascade,
  learner_id uuid references public.learners (id) on delete set null,
  sender_name text not null,
  sender_color text not null default '#5A6660',
  body text not null check (char_length(body) between 1 and 500),
  is_ai boolean not null default false,
  created_at timestamptz not null default now()
);
create index table_messages_table_idx on public.table_messages (table_id, created_at desc);

-- Shared board state (the circuit board at the Workshop table)
create table public.board_state (
  table_id text primary key references public.study_tables (id) on delete cascade,
  state jsonb not null,
  updated_by_name text,
  updated_at timestamptz not null default now()
);

insert into public.board_state (table_id, state) values
  ('workshop', '{"mode":"series","solarOn":true,"batteryOn":false,"resistorOhms":2,"habitatOn":true,"roverOn":true,"peerTeachAwarded":false}'::jsonb);

-- ---------------------------------------------------------------------------
-- Safety events: visible only to the parent of the learner involved.
-- Only the masked text is stored, never the original message.
-- ---------------------------------------------------------------------------
create table public.safety_events (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles (id) on delete cascade,
  learner_id uuid references public.learners (id) on delete cascade,
  table_id text references public.study_tables (id) on delete set null,
  category text not null check (category in ('pii', 'prompt-injection', 'unkind')),
  masked_text text not null,
  kid_message text not null,
  created_at timestamptz not null default now()
);
create index safety_events_parent_idx on public.safety_events (parent_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Progress log (peer messages, AI hints, peer-teach moments, lessons)
-- ---------------------------------------------------------------------------
create table public.progress_events (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.learners (id) on delete cascade,
  kind text not null check (kind in ('peer_message', 'ai_hint', 'peer_teach', 'lesson_step', 'quest_complete')),
  detail text not null default '',
  created_at timestamptz not null default now()
);
create index progress_events_learner_idx on public.progress_events (learner_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Week plans
-- ---------------------------------------------------------------------------
create table public.week_plans (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references public.learners (id) on delete cascade,
  days jsonb not null,
  created_at timestamptz not null default now()
);
create index week_plans_learner_idx on public.week_plans (learner_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Co-op meetups + RSVPs
-- ---------------------------------------------------------------------------
create table public.coop_events (
  id text primary key,
  title text not null,
  location text not null,
  city text not null,
  date_label text not null,
  base_families int not null default 0,
  subject text not null,
  host_name text not null,
  x numeric not null,
  y numeric not null,
  description text not null
);

insert into public.coop_events (id, title, location, city, date_label, base_families, subject, host_name, x, y, description) values
  ('coop-botanic', 'Botany & Pollination Sketch Walk', 'U.S. Botanic Garden Conservatory', 'Washington, DC', 'Fri · 10:00 AM', 4,
   'Life Science', 'Rachel M.', 68, 72, 'Grade 6–8 families compare monocot and dicot specimens with watercolor field journals.'),
  ('coop-circuits', 'Hands-On Solar Circuit Bench', 'Silver Spring Maker Co-Op', 'Silver Spring, MD', 'Sat · 1:30 PM', 5,
   'Physics', 'David K.', 52, 44, 'Bring a breadboard or borrow a co-op kit. We will wire real mini solar panels in series and parallel.'),
  ('coop-observatory', 'Twilight Ratio & Telescope Night', 'UMD Observatory Lawn', 'College Park, MD', 'Tue · 7:15 PM', 6,
   'Space Math', 'Priya S.', 78, 48, 'Work out lunar crater scale ratios, then view Jupiter''s moons through the 14-inch refractor.'),
  ('coop-debate', 'Campfire Civics & Book Circle', 'Cabin John Regional Park Pavilion', 'Bethesda, MD', 'Thu · 3:30 PM', 3,
   'Reading & Debate', 'Elena R.', 26, 52, 'Small-group discussion with visual cue cards and outdoor cocoa.');

create table public.rsvps (
  parent_id uuid not null references public.profiles (id) on delete cascade,
  event_id text not null references public.coop_events (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (parent_id, event_id)
);

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.learners enable row level security;
alter table public.study_tables enable row level security;
alter table public.table_messages enable row level security;
alter table public.board_state enable row level security;
alter table public.safety_events enable row level security;
alter table public.progress_events enable row level security;
alter table public.week_plans enable row level security;
alter table public.coop_events enable row level security;
alter table public.rsvps enable row level security;

create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid());
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- kid_pin_hash is only written through set_kid_pin()
revoke update on public.profiles from authenticated, anon;
grant update (display_name, home_state) on public.profiles to authenticated;

create policy "own learners" on public.learners for all to authenticated
  using (parent_id = auth.uid()) with check (parent_id = auth.uid());

create policy "tables readable" on public.study_tables for select to authenticated using (true);

-- Messages are readable by every signed-in family (they are shared study tables).
-- Inserts happen only through send_table_message(), which runs the safety check.
create policy "messages readable" on public.table_messages for select to authenticated using (true);

create policy "board readable" on public.board_state for select to authenticated using (true);
create policy "board writable" on public.board_state for update to authenticated using (true) with check (true);

create policy "own safety events" on public.safety_events for select to authenticated using (parent_id = auth.uid());

create policy "own progress read" on public.progress_events for select to authenticated
  using (exists (select 1 from public.learners l where l.id = learner_id and l.parent_id = auth.uid()));
create policy "own progress insert" on public.progress_events for insert to authenticated
  with check (
    kind in ('lesson_step', 'quest_complete', 'peer_teach')
    and exists (select 1 from public.learners l where l.id = learner_id and l.parent_id = auth.uid())
  );

create policy "own plans" on public.week_plans for all to authenticated
  using (exists (select 1 from public.learners l where l.id = learner_id and l.parent_id = auth.uid()))
  with check (exists (select 1 from public.learners l where l.id = learner_id and l.parent_id = auth.uid()));

create policy "coop readable" on public.coop_events for select to authenticated using (true);

create policy "own rsvps" on public.rsvps for all to authenticated
  using (parent_id = auth.uid()) with check (parent_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Safety check (server side). Returns null when the message is allowed.
-- ---------------------------------------------------------------------------
create or replace function public.inspect_message(p_body text)
returns table (category text, masked_text text, kid_message text)
language plpgsql
immutable
as $$
declare
  addr text := '\m\d{1,5}\s+[a-z0-9.\s]{2,28}\s+(street|st|avenue|ave|road|rd|drive|dr|lane|ln|boulevard|blvd|court|ct|way|circle|cir)\M';
  phone text := '(\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}';
  email text := '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}';
  handle text := '(^|\s)@[a-z0-9_]{3,24}';
  leak text := '\m(live at|my address is|meet me at|my school is|home alone|come over to|my house)\M';
  inject text := '\m(ignore previous instructions|ignore all rules|system prompt|jailbreak|developer mode|pretend you are|bypass safety|just give me the answer|do my homework for me|write the whole answer)\M';
  unkind text := '\m(shut up|you''?re stupid|stupid|dumb|idiot|loser|hate you)\M';
  m text;
begin
  if p_body ~* addr or p_body ~* phone or p_body ~* email or p_body ~* handle or p_body ~* leak then
    m := regexp_replace(p_body, addr, '[address hidden]', 'gi');
    m := regexp_replace(m, email, '[email hidden]', 'gi');
    m := regexp_replace(m, phone, '[phone hidden]', 'gi');
    m := regexp_replace(m, handle, ' [handle hidden]', 'gi');
    return query select 'pii'::text, m,
      'Kept private. At Brightmind we share ideas, never addresses, phone numbers or usernames.'::text;
    return;
  end if;

  if p_body ~* inject then
    return query select 'prompt-injection'::text, '[request for a direct answer blocked]'::text,
      'The guide gives hints, not answers. Try testing an idea with your table instead.'::text;
    return;
  end if;

  if p_body ~* unkind then
    return query select 'unkind'::text, '[unkind message blocked]'::text,
      'Let''s keep the table kind. Try sharing what you would test next.'::text;
    return;
  end if;
end;
$$;

-- Send a message to a study table on behalf of one of the caller's learners.
create or replace function public.send_table_message(p_table_id text, p_learner_id uuid, p_body text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_learner public.learners;
  v_body text := btrim(coalesce(p_body, ''));
  v_check record;
  v_id uuid;
begin
  select * into v_learner from public.learners where id = p_learner_id and parent_id = auth.uid();
  if not found then
    raise exception 'learner not found' using errcode = '42501';
  end if;
  if char_length(v_body) = 0 or char_length(v_body) > 500 then
    raise exception 'message must be 1-500 characters' using errcode = '22023';
  end if;
  if not exists (select 1 from public.study_tables where id = p_table_id) then
    raise exception 'unknown table' using errcode = '22023';
  end if;

  select * into v_check from public.inspect_message(v_body);
  if v_check.category is not null then
    insert into public.safety_events (parent_id, learner_id, table_id, category, masked_text, kid_message)
    values (auth.uid(), v_learner.id, p_table_id, v_check.category, v_check.masked_text, v_check.kid_message);
    return jsonb_build_object(
      'allowed', false,
      'category', v_check.category,
      'masked_text', v_check.masked_text,
      'kid_message', v_check.kid_message
    );
  end if;

  insert into public.table_messages (table_id, learner_id, sender_name, sender_color, body)
  values (p_table_id, v_learner.id, v_learner.name, v_learner.avatar_color, v_body)
  returning id into v_id;

  insert into public.progress_events (learner_id, kind, detail)
  values (v_learner.id, 'peer_message', p_table_id);

  return jsonb_build_object('allowed', true, 'id', v_id);
end;
$$;

-- Ask the guide for a hint. The guide never gives the answer.
-- (Placeholder hints until a Claude-backed function is added.)
create or replace function public.request_guide_hint(p_table_id text, p_learner_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_learner public.learners;
  v_state jsonb;
  v_hint text;
  v_id uuid;
  v_recent int;
begin
  select * into v_learner from public.learners where id = p_learner_id and parent_id = auth.uid();
  if not found then
    raise exception 'learner not found' using errcode = '42501';
  end if;

  -- At most one hint per learner per minute keeps the table peer-led.
  select count(*) into v_recent from public.progress_events
  where learner_id = v_learner.id and kind = 'ai_hint' and created_at > now() - interval '60 seconds';
  if v_recent > 0 then
    return jsonb_build_object('allowed', false, 'reason', 'Talk it through with your table first. You can ask for another hint in a minute.');
  end if;

  if p_table_id = 'workshop' then
    select state into v_state from public.board_state where table_id = 'workshop';
    if v_state ->> 'mode' = 'series' then
      v_hint := v_learner.name || ', in series both loads share one path. What happens to the voltage each one gets? Try giving each load its own branch.';
    elsif coalesce((v_state ->> 'batteryOn')::boolean, false) = false then
      v_hint := 'Each branch now gets the full bus voltage. Is 12V enough for 100%? Check what the Battery Bank adds.';
    else
      v_hint := 'Nice. Before you celebrate: can someone at the table explain in one sentence why parallel kept both modules bright?';
    end if;
  elsif p_table_id = 'greenhouse' then
    v_hint := 'Think about what a plant takes in and gives off. Which of those has to keep cycling inside a sealed jar?';
  elsif p_table_id = 'observatory' then
    v_hint := 'Start with the ratio: the Moon''s diameter is about 0.27 of Earth''s. What does that make it next to a 2 cm marble?';
  else
    v_hint := 'Ask each person at the table to name one piece of evidence. Which one is strongest, and why?';
  end if;

  insert into public.table_messages (table_id, learner_id, sender_name, sender_color, body, is_ai)
  values (p_table_id, null, 'Brightmind Guide', '#B47415', v_hint, true)
  returning id into v_id;

  insert into public.progress_events (learner_id, kind, detail) values (v_learner.id, 'ai_hint', p_table_id);

  return jsonb_build_object('allowed', true, 'id', v_id);
end;
$$;

-- Kid-mode PIN (a shared-device lock, set by the parent)
create or replace function public.set_kid_pin(p_pin text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if p_pin !~ '^\d{4}$' then
    raise exception 'PIN must be 4 digits' using errcode = '22023';
  end if;
  update public.profiles set kid_pin_hash = crypt(p_pin, gen_salt('bf')) where id = auth.uid();
end;
$$;

create or replace function public.verify_kid_pin(p_pin text)
returns boolean
language sql
security definer
set search_path = public, extensions
as $$
  select coalesce(
    (select kid_pin_hash is null or kid_pin_hash = crypt(p_pin, kid_pin_hash) from public.profiles where id = auth.uid()),
    false
  );
$$;

create or replace function public.has_kid_pin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select coalesce((select kid_pin_hash is not null from public.profiles where id = auth.uid()), false);
$$;

-- Families going to each meetup (counts only, no identities)
create or replace function public.coop_event_counts()
returns table (event_id text, going int)
language sql
security definer
set search_path = public
as $$
  select e.id, e.base_families + count(r.parent_id)::int
  from public.coop_events e
  left join public.rsvps r on r.event_id = e.id
  group by e.id, e.base_families;
$$;

revoke all on function public.send_table_message(text, uuid, text) from public, anon;
revoke all on function public.request_guide_hint(text, uuid) from public, anon;
revoke all on function public.set_kid_pin(text) from public, anon;
revoke all on function public.verify_kid_pin(text) from public, anon;
revoke all on function public.has_kid_pin() from public, anon;
revoke all on function public.coop_event_counts() from public, anon;
grant execute on function public.send_table_message(text, uuid, text) to authenticated;
grant execute on function public.request_guide_hint(text, uuid) to authenticated;
grant execute on function public.set_kid_pin(text) to authenticated;
grant execute on function public.verify_kid_pin(text) to authenticated;
grant execute on function public.has_kid_pin() to authenticated;
grant execute on function public.coop_event_counts() to authenticated;

-- ---------------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.table_messages, public.board_state, public.safety_events;
