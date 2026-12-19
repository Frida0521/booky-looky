-- Chat grupal de la sala de lectura: para hablar con quien está leyendo a la vez.
-- Lo ven todas las lectoras con sesión.
-- Cómo usarla: copia todo este archivo en Supabase → SQL Editor y pulsa "Run".
-- Se puede ejecutar más de una vez sin problema.

create table if not exists public.mensajes_sala (
  id uuid primary key default gen_random_uuid(),
  lectora_id uuid not null default auth.uid()
    references public.perfiles (id) on delete cascade,
  texto text not null check (char_length(texto) between 1 and 1000),
  creado_en timestamptz not null default now()
);

create index if not exists mensajes_sala_creado_en_idx
  on public.mensajes_sala (creado_en desc);

alter table public.mensajes_sala enable row level security;

-- Todas las lectoras con sesión leen el chat de la sala
drop policy if exists "Lectoras con sesión leen el chat de la sala" on public.mensajes_sala;
create policy "Lectoras con sesión leen el chat de la sala"
  on public.mensajes_sala for select to authenticated using (true);

-- Cada una escribe solo como ella misma
drop policy if exists "Cada lectora escribe en el chat de la sala" on public.mensajes_sala;
create policy "Cada lectora escribe en el chat de la sala"
  on public.mensajes_sala for insert to authenticated
  with check ((select auth.uid()) = lectora_id);

-- Y borra solo sus propios mensajes
drop policy if exists "Cada lectora borra sus mensajes de la sala" on public.mensajes_sala;
create policy "Cada lectora borra sus mensajes de la sala"
  on public.mensajes_sala for delete to authenticated
  using ((select auth.uid()) = lectora_id);

grant select, insert, delete on public.mensajes_sala to authenticated;

-- Que Supabase avise al momento cuando llega un mensaje nuevo (Realtime)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'mensajes_sala'
  ) then
    alter publication supabase_realtime add table public.mensajes_sala;
  end if;
end $$;

-- Avisamos a Supabase de que hay una tabla nueva (para que la vea enseguida)
notify pgrst, 'reload schema';
