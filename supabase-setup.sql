-- AulaNotas: almacenamiento sincronizado por docente
-- Ejecutar una sola vez en Supabase > SQL Editor > New query.
create table if not exists public.teacher_data (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{"courses":[]}'::jsonb,
  updated_at timestamptz not null default now(),
  revision bigint not null default 1
);
alter table public.teacher_data enable row level security;
drop policy if exists "teacher reads own AulaNotas data" on public.teacher_data;
create policy "teacher reads own AulaNotas data"
  on public.teacher_data for select to authenticated
  using (auth.uid() = owner_id);
drop policy if exists "teacher inserts own AulaNotas data" on public.teacher_data;
create policy "teacher inserts own AulaNotas data"
  on public.teacher_data for insert to authenticated
  with check (auth.uid() = owner_id);
drop policy if exists "teacher updates own AulaNotas data" on public.teacher_data;
create policy "teacher updates own AulaNotas data"
  on public.teacher_data for update to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);
grant select, insert, update on public.teacher_data to authenticated;
