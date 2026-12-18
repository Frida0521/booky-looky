-- Avatar con imagen: cada lectora puede subir un personaje o dibujo como avatar.
-- Las imágenes se guardan en Supabase Storage, en la "carpeta" (bucket) avatares.
-- Cómo usarla: copia todo este archivo en Supabase → SQL Editor y pulsa "Run".
-- Se puede ejecutar más de una vez sin problema.

-- 1. La carpeta de imágenes: pública para ver, máximo 1 MB, solo imágenes
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatares', 'avatares', true, 1048576, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update
  set public = true,
      file_size_limit = 1048576,
      allowed_mime_types = array['image/webp', 'image/png', 'image/jpeg'];

-- 2. Reglas: cada lectora solo sube, cambia o borra imágenes en SU carpeta
--    (la carpeta se llama igual que su id).
drop policy if exists "Cada lectora ve su carpeta de avatar" on storage.objects;
create policy "Cada lectora ve su carpeta de avatar"
  on storage.objects for select to authenticated
  using (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Cada lectora sube su avatar" on storage.objects;
create policy "Cada lectora sube su avatar"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Cada lectora cambia su avatar" on storage.objects;
create policy "Cada lectora cambia su avatar"
  on storage.objects for update to authenticated
  using (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Cada lectora borra su avatar" on storage.objects;
create policy "Cada lectora borra su avatar"
  on storage.objects for delete to authenticated
  using (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 3. En el perfil guardamos la dirección de la imagen (si la tiene)
alter table public.perfiles
  add column if not exists foto_url text
    check (
      char_length(foto_url) <= 300
      and foto_url ~ '^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/avatares/'
    );

-- Avisamos a Supabase de que la tabla cambió (para que lo vea enseguida)
notify pgrst, 'reload schema';
