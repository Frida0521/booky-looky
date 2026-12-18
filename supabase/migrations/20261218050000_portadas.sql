-- Portadas reales: guarda la portada (de Open Library) de cada libro y de cada club.
-- Cómo usarla: copia todo este archivo en Supabase → SQL Editor y pulsa "Run".
-- Se puede ejecutar más de una vez sin problema.

-- Solo aceptamos direcciones de portadas de Open Library, por seguridad.
alter table public.lecturas
  add column if not exists portada_url text
    check (portada_url ~ '^https://covers\.openlibrary\.org/b/id/[0-9]{1,12}-[SML]\.jpg$');

alter table public.clubes
  add column if not exists portada_url text
    check (portada_url ~ '^https://covers\.openlibrary\.org/b/id/[0-9]{1,12}-[SML]\.jpg$');
