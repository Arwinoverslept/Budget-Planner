-- ============================================================================
-- Budget Planner — Supabase schema + Row-Level Security
-- ----------------------------------------------------------------------------
-- Paste this whole file into your Supabase dashboard → SQL Editor → New query,
-- then click "Run". It creates four tables (all scoped to the logged-in user)
-- and RLS policies that guarantee each user can only read/write their OWN rows.
-- Safe to run more than once (uses IF NOT EXISTS / idempotent policies).
-- ============================================================================

-- ----- SETTINGS (one row per user) -----------------------------------------
create table if not exists public.settings (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  currency text not null default 'PHP',
  locale   text default 'en-PH',
  theme    text not null default 'system'
);

-- ----- CATEGORIES (per-user; id is a slug or uuid string) -------------------
create table if not exists public.categories (
  user_id    uuid not null references auth.users (id) on delete cascade,
  id         text not null,
  name       text not null,
  color      text not null,
  icon       text not null,
  is_default boolean not null default false,
  primary key (user_id, id)
);

-- ----- BUDGETS (per-user, per-month) ----------------------------------------
create table if not exists public.budgets (
  user_id   uuid not null references auth.users (id) on delete cascade,
  month_key text not null,               -- "YYYY-MM"
  amount    numeric not null default 0,
  primary key (user_id, month_key)
);

-- ----- EXPENSES -------------------------------------------------------------
create table if not exists public.expenses (
  id             uuid primary key,
  user_id        uuid not null references auth.users (id) on delete cascade,
  date           text not null,          -- "YYYY-MM-DD"
  time           text,                   -- "HH:mm"
  name           text not null,
  category_id    text,
  amount         numeric not null default 0,
  payment_method text,
  notes          text default '',
  tags           text[] default '{}',
  favorite       boolean default false,
  recurring      boolean default false,
  recurrence     text default 'none',
  series_id      uuid,
  receipt        text default '',        -- base64 data URL (small, downscaled)
  created_at     bigint,                 -- epoch ms
  updated_at     bigint
);

create index if not exists expenses_user_date_idx on public.expenses (user_id, date);

-- ----- ROW-LEVEL SECURITY ---------------------------------------------------
alter table public.settings   enable row level security;
alter table public.categories enable row level security;
alter table public.budgets    enable row level security;
alter table public.expenses   enable row level security;

-- Each table: a single policy allowing all actions only on the user's own rows.
do $$
declare t text;
begin
  foreach t in array array['settings','categories','budgets','expenses'] loop
    execute format('drop policy if exists "own rows" on public.%I;', t);
    execute format(
      'create policy "own rows" on public.%I
         for all
         using (auth.uid() = user_id)
         with check (auth.uid() = user_id);', t);
  end loop;
end $$;
