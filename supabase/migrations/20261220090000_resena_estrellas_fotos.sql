-- Reseña con estrellas y fotos: la calificación de 1 a 5 estrellas, dos
-- preguntas nuevas para cada libro ("¿cómo imaginas el ambiente?" y "¿cómo
-- imaginas a los personajes principales?") y fotos para cada parte.
-- Cómo usarla: copia todo este archivo en Supabase → SQL Editor y pulsa "Run".
-- Se puede ejecutar más de una vez sin problema.

-- 1. La calificación (de 1 a 5 estrellas) y las respuestas a las dos preguntas
alter table public.lecturas
  add column if not exists calificacion smallint check (calificacion between 1 and 5),
  add column if not exists ambiente text check (char_length(ambiente) <= 2000),
  add column if not exists personajes text check (char_length(personajes) <= 2000);

-- 2. La carpeta de fotos: pública para ver, máximo 2 MB por foto, solo imágenes
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos-lecturas', 'fotos-lecturas', true, 2097152, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update
  set public = true,
      file_size_limit = 2097152,
      allowed_mime_types = array['image/webp', 'image/png', 'image/jpeg'];

-- Cada lectora solo sube o borra fotos en SU carpeta (la carpeta se llama igual que su id)
drop policy if exists "Cada lectora ve su carpeta de fotos" on storage.objects;
create policy "Cada lectora ve su carpeta de fotos"
  on storage.objects for select to authenticated
  using (bucket_id = 'fotos-lecturas' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Cada lectora sube sus fotos" on storage.objects;
create policy "Cada lectora sube sus fotos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos-lecturas' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Cada lectora borra sus fotos" on storage.objects;
create policy "Cada lectora borra sus fotos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'fotos-lecturas' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 3. La lista de fotos de cada libro y a qué parte de la reseña pertenecen
create table if not exists public.fotos_lectura (
  id uuid primary key default gen_random_uuid(),
  lectura_id uuid not null references public.lecturas (id) on delete cascade,
  lectora_id uuid not null default auth.uid()
    references public.perfiles (id) on delete cascade,
  seccion text not null check (seccion in ('resena', 'ambiente', 'personajes')),
  url text not null check (
    char_length(url) <= 400
    and url ~ '^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/fotos-lecturas/'
  ),
  pie text check (char_length(pie) <= 120),
  creado_en timestamptz not null default now()
);

create index if not exists fotos_lectura_lectura_id_idx on public.fotos_lectura (lectura_id);

alter table public.fotos_lectura enable row level security;

-- Las lectoras con sesión ven todas las fotos (los tableros son públicos).
drop policy if exists "Lectoras con sesión ven las fotos" on public.fotos_lectura;
create policy "Lectoras con sesión ven las fotos"
  on public.fotos_lectura for select
  to authenticated
  using (true);

-- Solo puedes poner fotos en TUS lecturas, y en tu carpeta.
drop policy if exists "Cada lectora pone fotos en sus lecturas" on public.fotos_lectura;
create policy "Cada lectora pone fotos en sus lecturas"
  on public.fotos_lectura for insert
  to authenticated
  with check (
    (select auth.uid()) = lectora_id
    and url like '%/fotos-lecturas/' || (select auth.uid())::text || '/%'
    and exists (
      select 1 from public.lecturas l
      where l.id = lectura_id and l.lectora_id = (select auth.uid())
    )
  );

-- Y solo puedes quitar tus propias fotos.
drop policy if exists "Cada lectora quita sus fotos" on public.fotos_lectura;
create policy "Cada lectora quita sus fotos"
  on public.fotos_lectura for delete
  to authenticated
  using ((select auth.uid()) = lectora_id);

grant select, insert, delete on public.fotos_lectura to authenticated;

-- Avisamos a Supabase de que las tablas cambiaron (para que lo vea enseguida)
notify pgrst, 'reload schema';
