-- Tabla de perfiles: un perfil por cada lectora.
-- Cómo usarla: copia todo este archivo en Supabase → SQL Editor y pulsa "Run".
-- Se puede ejecutar más de una vez sin problema.

create table if not exists public.perfiles (
  -- El mismo id que la cuenta de la lectora (si borra su cuenta, se borra su perfil)
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 40),
  avatar text not null default '🐱'
    check (avatar in ('🐱', '🐰', '🐻', '🦊', '🐸', '🐼', '🐧', '🦉')),
  libro_favorito text check (char_length(libro_favorito) <= 120),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

-- Seguridad (RLS): nadie puede tocar la tabla salvo lo que permitan las reglas de abajo.
alter table public.perfiles enable row level security;

-- Regla 1: las lectoras con sesión iniciada pueden ver los perfiles (es una comunidad).
drop policy if exists "Lectoras con sesión ven los perfiles" on public.perfiles;
create policy "Lectoras con sesión ven los perfiles"
  on public.perfiles for select
  to authenticated
  using (true);

-- Regla 2: cada lectora solo puede crear SU propio perfil.
drop policy if exists "Cada lectora crea su propio perfil" on public.perfiles;
create policy "Cada lectora crea su propio perfil"
  on public.perfiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

-- Regla 3: cada lectora solo puede editar SU propio perfil.
drop policy if exists "Cada lectora edita su propio perfil" on public.perfiles;
create policy "Cada lectora edita su propio perfil"
  on public.perfiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Permisos básicos para las lectoras con sesión (las reglas de arriba siguen mandando).
grant select, insert, update on public.perfiles to authenticated;
