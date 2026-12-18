-- Bloques tipo Notion: notas largas en el visión board de cada lectura
-- (títulos, texto, listas, citas, notas destacadas y separadores).
-- Cómo usarla: copia todo este archivo en Supabase → SQL Editor y pulsa "Run".
-- Se puede ejecutar más de una vez sin problema.

create table if not exists public.bloques (
  id uuid primary key default gen_random_uuid(),
  lectura_id uuid not null references public.lecturas (id) on delete cascade,
  lectora_id uuid not null default auth.uid()
    references public.perfiles (id) on delete cascade,
  tipo text not null
    check (tipo in ('titulo', 'texto', 'lista', 'cita', 'destacado', 'separador')),
  contenido text not null default '' check (char_length(contenido) <= 2000),
  -- La posición del bloque en la página (1, 2, 3…)
  orden integer not null default 0,
  creado_en timestamptz not null default now()
);

create index if not exists bloques_lectura_id_idx on public.bloques (lectura_id, orden);

alter table public.bloques enable row level security;

-- Todas las lectoras con sesión leen las notas (los tableros son públicos).
drop policy if exists "Lectoras con sesión ven los bloques" on public.bloques;
create policy "Lectoras con sesión ven los bloques"
  on public.bloques for select to authenticated using (true);

-- Solo puedes escribir bloques en TUS lecturas.
drop policy if exists "Cada lectora escribe bloques en sus lecturas" on public.bloques;
create policy "Cada lectora escribe bloques en sus lecturas"
  on public.bloques for insert to authenticated
  with check (
    (select auth.uid()) = lectora_id
    and exists (
      select 1 from public.lecturas l
      where l.id = lectura_id and l.lectora_id = (select auth.uid())
    )
  );

drop policy if exists "Cada lectora edita sus bloques" on public.bloques;
create policy "Cada lectora edita sus bloques"
  on public.bloques for update to authenticated
  using ((select auth.uid()) = lectora_id)
  with check ((select auth.uid()) = lectora_id);

drop policy if exists "Cada lectora borra sus bloques" on public.bloques;
create policy "Cada lectora borra sus bloques"
  on public.bloques for delete to authenticated
  using ((select auth.uid()) = lectora_id);

grant select, insert, update, delete on public.bloques to authenticated;

-- Avisamos a Supabase de que hay una tabla nueva (para que la vea enseguida)
notify pgrst, 'reload schema';
