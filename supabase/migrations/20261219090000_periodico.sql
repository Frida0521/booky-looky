-- El periódico de Booky Looky: la portada con las novedades de la comunidad.
-- 1. Guarda CUÁNDO cambió de estado cada libro (cuándo empezaste o terminaste
--    de leerlo), para poder decir "Luna empezó a leer… hace 2 h".
-- 2. Crea las "lecturas de internet": artículos (de Substack, blogs, revistas…)
--    que las lectoras recomiendan.
-- Cómo usarla: copia todo este archivo en Supabase → SQL Editor y pulsa "Run".
-- Se puede ejecutar más de una vez sin problema.

-- 1. Cuándo cambió de estado cada libro
alter table public.lecturas add column if not exists estado_desde timestamptz;

-- Para los libros que ya existían, usamos su última actualización
update public.lecturas set estado_desde = actualizado_en where estado_desde is null;

alter table public.lecturas alter column estado_desde set default now();
alter table public.lecturas alter column estado_desde set not null;

-- Lo pone la base de datos sola (así nadie puede inventarse la fecha)
create or replace function public.marcar_cambio_de_estado()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or new.estado is distinct from old.estado then
    new.estado_desde := now();
  else
    new.estado_desde := old.estado_desde;
  end if;
  return new;
end;
$$;

drop trigger if exists lecturas_estado_desde on public.lecturas;
create trigger lecturas_estado_desde
  before insert or update on public.lecturas
  for each row execute function public.marcar_cambio_de_estado();

create index if not exists lecturas_estado_desde_idx
  on public.lecturas (estado, estado_desde desc);

-- 2. Lecturas de internet recomendadas
create table if not exists public.lecturas_web (
  id uuid primary key default gen_random_uuid(),
  lectora_id uuid not null default auth.uid()
    references public.perfiles (id) on delete cascade,
  url text not null
    check (char_length(url) <= 500 and url ~ '^https?://[^[:space:]]+$'),
  titulo text not null check (char_length(titulo) between 1 and 200),
  comentario text check (char_length(comentario) <= 500),
  creado_en timestamptz not null default now()
);

create index if not exists lecturas_web_creado_en_idx on public.lecturas_web (creado_en desc);

alter table public.lecturas_web enable row level security;

-- Todas las lectoras con sesión las leen; cada una comparte y borra las suyas
drop policy if exists "Lectoras con sesión ven las lecturas web" on public.lecturas_web;
create policy "Lectoras con sesión ven las lecturas web"
  on public.lecturas_web for select to authenticated using (true);

drop policy if exists "Cada lectora comparte lecturas web" on public.lecturas_web;
create policy "Cada lectora comparte lecturas web"
  on public.lecturas_web for insert to authenticated
  with check ((select auth.uid()) = lectora_id);

drop policy if exists "Cada lectora borra sus lecturas web" on public.lecturas_web;
create policy "Cada lectora borra sus lecturas web"
  on public.lecturas_web for delete to authenticated
  using ((select auth.uid()) = lectora_id);

grant select, insert, delete on public.lecturas_web to authenticated;

-- Para que Supabase vea los cambios enseguida
notify pgrst, 'reload schema';
