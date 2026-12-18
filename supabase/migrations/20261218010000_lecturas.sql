-- Tabla de lecturas: los libros de cada lectora y en qué estado están.
-- Cómo usarla: copia todo este archivo en Supabase → SQL Editor y pulsa "Run".
-- Se puede ejecutar más de una vez sin problema.

create table if not exists public.lecturas (
  id uuid primary key default gen_random_uuid(),
  -- De quién es esta lectura (hace falta tener perfil para añadir libros)
  lectora_id uuid not null default auth.uid()
    references public.perfiles (id) on delete cascade,
  titulo text not null check (char_length(titulo) between 1 and 150),
  autora text check (char_length(autora) <= 100),
  estado text not null default 'leyendo'
    check (estado in ('leyendo', 'terminado', 'quiero_leer')),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

-- Para encontrar rápido los libros de cada lectora
create index if not exists lecturas_lectora_id_idx on public.lecturas (lectora_id);

-- Seguridad (RLS)
alter table public.lecturas enable row level security;

-- Es una red social: las lectoras con sesión pueden ver las lecturas de todas.
drop policy if exists "Lectoras con sesión ven las lecturas" on public.lecturas;
create policy "Lectoras con sesión ven las lecturas"
  on public.lecturas for select
  to authenticated
  using (true);

-- Pero cada una solo añade, cambia o borra SUS libros.
drop policy if exists "Cada lectora añade sus libros" on public.lecturas;
create policy "Cada lectora añade sus libros"
  on public.lecturas for insert
  to authenticated
  with check ((select auth.uid()) = lectora_id);

drop policy if exists "Cada lectora edita sus libros" on public.lecturas;
create policy "Cada lectora edita sus libros"
  on public.lecturas for update
  to authenticated
  using ((select auth.uid()) = lectora_id)
  with check ((select auth.uid()) = lectora_id);

drop policy if exists "Cada lectora borra sus libros" on public.lecturas;
create policy "Cada lectora borra sus libros"
  on public.lecturas for delete
  to authenticated
  using ((select auth.uid()) = lectora_id);

grant select, insert, update, delete on public.lecturas to authenticated;
