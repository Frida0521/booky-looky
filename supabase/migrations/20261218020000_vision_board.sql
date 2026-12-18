-- Visión board: fondo temático, playlist y reseña de cada lectura, y sus pines.
-- Cómo usarla: copia todo este archivo en Supabase → SQL Editor y pulsa "Run".
-- Se puede ejecutar más de una vez sin problema.

-- 1. Nuevas columnas en las lecturas
alter table public.lecturas
  add column if not exists fondo text not null default 'bosque'
    check (fondo in ('bosque', 'cafe', 'noche', 'fresas', 'mar', 'biblioteca')),
  add column if not exists playlist_url text
    check (char_length(playlist_url) <= 300 and playlist_url like 'https://%'),
  add column if not exists resena text
    check (char_length(resena) <= 2000);

-- 2. Tabla de pines: notitas de visión lectora pegadas en el tablero
create table if not exists public.pines (
  id uuid primary key default gen_random_uuid(),
  lectura_id uuid not null references public.lecturas (id) on delete cascade,
  lectora_id uuid not null default auth.uid()
    references public.perfiles (id) on delete cascade,
  tipo text not null
    check (tipo in ('idea', 'frase', 'llorar', 'pregunta', 'giro')),
  pagina text check (char_length(pagina) <= 20),
  texto text not null check (char_length(texto) between 1 and 500),
  creado_en timestamptz not null default now()
);

create index if not exists pines_lectura_id_idx on public.pines (lectura_id);

alter table public.pines enable row level security;

-- Las lectoras con sesión ven todos los pines (los tableros son públicos).
drop policy if exists "Lectoras con sesión ven los pines" on public.pines;
create policy "Lectoras con sesión ven los pines"
  on public.pines for select
  to authenticated
  using (true);

-- Solo puedes poner pines en TUS lecturas.
drop policy if exists "Cada lectora pone pines en sus lecturas" on public.pines;
create policy "Cada lectora pone pines en sus lecturas"
  on public.pines for insert
  to authenticated
  with check (
    (select auth.uid()) = lectora_id
    and exists (
      select 1 from public.lecturas l
      where l.id = lectura_id and l.lectora_id = (select auth.uid())
    )
  );

-- Y solo puedes quitar tus propios pines.
drop policy if exists "Cada lectora quita sus pines" on public.pines;
create policy "Cada lectora quita sus pines"
  on public.pines for delete
  to authenticated
  using ((select auth.uid()) = lectora_id);

grant select, insert, delete on public.pines to authenticated;
