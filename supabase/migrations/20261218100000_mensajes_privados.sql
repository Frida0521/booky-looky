-- Mensajes privados 1 a 1 entre dos lectoras, y bloqueos.
-- Solo las dos personas de la conversación pueden leer sus mensajes.
-- Cómo usarla: copia todo este archivo en Supabase → SQL Editor y pulsa "Run".
-- Se puede ejecutar más de una vez sin problema.

-- 1. Bloqueos: si me bloqueas, no puedo escribirte
create table if not exists public.bloqueos (
  bloqueadora_id uuid not null default auth.uid()
    references public.perfiles (id) on delete cascade,
  bloqueada_id uuid not null references public.perfiles (id) on delete cascade,
  creado_en timestamptz not null default now(),
  primary key (bloqueadora_id, bloqueada_id),
  check (bloqueadora_id <> bloqueada_id)
);

alter table public.bloqueos enable row level security;

-- Cada una ve, crea y quita solo SUS bloqueos (la bloqueada no se entera)
drop policy if exists "Cada lectora ve sus bloqueos" on public.bloqueos;
create policy "Cada lectora ve sus bloqueos"
  on public.bloqueos for select to authenticated
  using ((select auth.uid()) = bloqueadora_id);

drop policy if exists "Cada lectora bloquea" on public.bloqueos;
create policy "Cada lectora bloquea"
  on public.bloqueos for insert to authenticated
  with check ((select auth.uid()) = bloqueadora_id);

drop policy if exists "Cada lectora desbloquea" on public.bloqueos;
create policy "Cada lectora desbloquea"
  on public.bloqueos for delete to authenticated
  using ((select auth.uid()) = bloqueadora_id);

grant select, insert, delete on public.bloqueos to authenticated;

-- ¿"quien" bloqueó a "a_quien"? (lo usa la regla de los mensajes; salta el RLS
-- solo para esta pregunta de sí/no, sin enseñar la lista de bloqueos)
create or replace function public.me_bloqueo(quien uuid, a_quien uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.bloqueos
    where bloqueadora_id = quien and bloqueada_id = a_quien
  );
$$;

revoke all on function public.me_bloqueo(uuid, uuid) from public, anon;
grant execute on function public.me_bloqueo(uuid, uuid) to authenticated;

-- 2. Los mensajes privados
create table if not exists public.mensajes_privados (
  id uuid primary key default gen_random_uuid(),
  de_id uuid not null default auth.uid()
    references public.perfiles (id) on delete cascade,
  para_id uuid not null references public.perfiles (id) on delete cascade,
  texto text not null check (char_length(texto) between 1 and 1000),
  creado_en timestamptz not null default now(),
  leido_en timestamptz,
  check (de_id <> para_id)
);

create index if not exists mensajes_privados_para_idx
  on public.mensajes_privados (para_id, creado_en desc);
create index if not exists mensajes_privados_de_idx
  on public.mensajes_privados (de_id, creado_en desc);

alter table public.mensajes_privados enable row level security;

-- Solo las dos lectoras de la conversación leen los mensajes
drop policy if exists "Solo las dos lectoras leen sus mensajes" on public.mensajes_privados;
create policy "Solo las dos lectoras leen sus mensajes"
  on public.mensajes_privados for select to authenticated
  using ((select auth.uid()) in (de_id, para_id));

-- Escribes solo como tú, y no si la otra persona te bloqueó (ni si tú la bloqueaste)
drop policy if exists "Cada lectora envía sus mensajes" on public.mensajes_privados;
create policy "Cada lectora envía sus mensajes"
  on public.mensajes_privados for insert to authenticated
  with check (
    (select auth.uid()) = de_id
    and not public.me_bloqueo(para_id, de_id)
    and not public.me_bloqueo(de_id, para_id)
  );

-- Quien recibe puede marcar como leído (solo la columna leido_en, ver "grant" abajo)
drop policy if exists "Quien recibe marca como leído" on public.mensajes_privados;
create policy "Quien recibe marca como leído"
  on public.mensajes_privados for update to authenticated
  using ((select auth.uid()) = para_id)
  with check ((select auth.uid()) = para_id);

-- Quien envía puede borrar su mensaje
drop policy if exists "Cada lectora borra sus mensajes enviados" on public.mensajes_privados;
create policy "Cada lectora borra sus mensajes enviados"
  on public.mensajes_privados for delete to authenticated
  using ((select auth.uid()) = de_id);

grant select, insert, delete on public.mensajes_privados to authenticated;
revoke update on public.mensajes_privados from authenticated;
grant update (leido_en) on public.mensajes_privados to authenticated;

-- 3. Que Supabase avise al momento cuando llega un mensaje (Realtime)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'mensajes_privados'
  ) then
    alter publication supabase_realtime add table public.mensajes_privados;
  end if;
end $$;

-- Avisamos a Supabase de que hay tablas nuevas (para que las vea enseguida)
notify pgrst, 'reload schema';
