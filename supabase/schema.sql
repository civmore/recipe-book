-- Книга рецептов: схема Supabase (запускается один раз в SQL Editor)
-- Комментарии хранятся внутри рецепта в колонке comments (jsonb): [{id, text, createdAt}]

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  source_url text,
  image_url text,
  ingredients text[] not null default '{}',
  preparation text not null default '',
  is_favorite boolean not null default false,
  archived boolean not null default false,
  archive_reason text,
  comments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index recipes_user_created_idx on public.recipes (user_id, created_at desc);

-- Правила доступа к строкам (RLS): каждый видит и меняет только свои рецепты
alter table public.recipes enable row level security;

create policy "recipes_select_own" on public.recipes
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "recipes_insert_own" on public.recipes
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "recipes_update_own" on public.recipes
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Права на операции (Data API). Удаления в приложении нет (только архив), поэтому delete не выдаём.
-- Гость (anon) к таблице доступа не имеет.
revoke all on public.recipes from anon;
grant select, insert, update on public.recipes to authenticated;

-- Автообновление updated_at
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger recipes_set_updated_at
  before update on public.recipes
  for each row execute function public.set_updated_at();
