-- Sesiones de lectura de la sala: cuándo empezó cada lectora a leer y cuándo terminó.
-- Así el cronómetro sigue contando aunque cierres la pestaña, hasta que pulses
-- "Terminar por hoy".
-- Cómo usarla: copia todo este archivo en Supabase → SQL Editor y pulsa "Run".
-- Se puede ejecutar más de una vez sin problema.

create table if not exists public.sesiones_lectura (
  id uuid primary key default gen_random_uuid(),
  lectora_id uuid not null default auth.uid()
    references public.perfiles (id) on delete cascade,
  -- El libro que está leyendo (si lo borra de su estantería, la sesión se queda)
  lectura_id uuid references public.lecturas (id) on delete set null,
  titulo text not null check (char_length(titulo) between 1 and 150),
  portada_url text check (char_length(portada_url) <= 300),
  empezada_en timestamptz not null default now(),
  terminada_en timestamptz,
  check (terminada_en is null or terminada_en >= empezada_en)
);

-- Cada lectora solo puede tener UNA sesión abierta a la vez
create unique index if not exists sesiones_lectura_una_abierta
  on public.sesiones_lectura (lectora_id) where terminada_en is null;

create index if not exists sesiones_lectura_abiertas_idx
  on public.sesiones_lectura (empezada_en) where terminada_en is null;

alter table public.sesiones_lectura enable row level security;

-- Todas las lectoras con sesión ven quién está leyendo
drop policy if exists "Lectoras con sesión ven las sesiones" on public.sesiones_lectura;
create policy "Lectoras con sesión ven las sesiones"
  on public.sesiones_lectura for select to authenticated using (true);

-- Cada una empieza y termina SOLO sus sesiones
drop policy if exists "Cada lectora empieza sus sesiones" on public.sesiones_lectura;
create policy "Cada lectora empieza sus sesiones"
  on public.sesiones_lectura for insert to authenticated
  with check ((select auth.uid()) = lectora_id);

drop policy if exists "Cada lectora termina sus sesiones" on public.sesiones_lectura;
create policy "Cada lectora termina sus sesiones"
  on public.sesiones_lectura for update to authenticated
  using ((select auth.uid()) = lectora_id)
  with check ((select auth.uid()) = lectora_id);

grant select, insert, update on public.sesiones_lectura to authenticated;

-- Que Supabase avise al momento cuando alguien empieza o termina (Realtime)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'sesiones_lectura'
  ) then
    alter publication supabase_realtime add table public.sesiones_lectura;
  end if;
end $$;

-- Avisamos a Supabase de que hay una tabla nueva (para que la vea enseguida)
notify pgrst, 'reload schema';
