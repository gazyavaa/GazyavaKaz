-- GazyavaKaz: профиль Telegram и журнал демонстрационных игровых раундов
create table if not exists public.profiles (
  telegram_id bigint primary key,
  username text,
  first_name text,
  last_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.game_history (
  id bigint generated always as identity primary key,
  telegram_id bigint not null references public.profiles(telegram_id) on delete cascade,
  game text not null,
  result jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists game_history_user_created_idx
  on public.game_history (telegram_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.game_history enable row level security;

-- Доступ к таблицам из браузера закрыт. Сервер обращается через Supabase Secret key.
revoke all on public.profiles from anon, authenticated;
revoke all on public.game_history from anon, authenticated;
