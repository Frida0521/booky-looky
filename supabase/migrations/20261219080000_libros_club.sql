-- Varios libros por club: los "próximos" (propuestos por las miembros) y los
-- que el club "ya leyó". El libro actual sigue guardado en la tabla clubes.
-- Cómo usarla: copia todo este archivo en Supabase → SQL Editor y pulsa "Run".
-- Se puede ejecutar más de una vez sin problema.

create table if not exists public.libros_club (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubes (id) on delete cascade,
  titulo text not null check (char_length(titulo) between 1 and 150),
  autora text check (char_length(autora) <= 100),
  portada_url text
    check (portada_url ~ '^https://covers\.openlibrary\.org/b/id/[0-9]{1,12}-[SML]\.jpg$'),
  -- 'siguiente' = en la lista de próximos; 'leido' = el club ya lo terminó
  estado text not null default 'siguiente' check (estado in ('siguiente', 'leido')),
  agregado_por uuid not null default auth.uid()
    references public.perfiles (id) on delete cascade,
  creado_en timestamptz not null default now(),
  terminado_en timestamptz
);

create index if not exists libros_club_club_id_idx on public.libros_club (club_id);

alter table public.libros_club enable row level security;

-- Todas las lectoras con sesión ven los libros de los clubes
drop policy if exists "Lectoras con sesión ven los libros de los clubes" on public.libros_club;
create policy "Lectoras con sesión ven los libros de los clubes"
  on public.libros_club for select to authenticated using (true);

-- Las miembros proponen próximos libros; solo la creadora marca uno como leído
drop policy if exists "Las miembros proponen libros" on public.libros_club;
create policy "Las miembros proponen libros"
  on public.libros_club for insert to authenticated
  with check (
    (select auth.uid()) = agregado_por
    and exists (
      select 1 from public.miembros_club m
      where m.club_id = libros_club.club_id
        and m.lectora_id = (select auth.uid())
    )
    and (
      estado = 'siguiente'
      or exists (
        select 1 from public.clubes c
        where c.id = libros_club.club_id
          and c.creadora_id = (select auth.uid())
      )
    )
  );

-- Quitar un libro: quien lo propuso o la creadora del club
drop policy if exists "Quien lo propuso o la creadora lo quita" on public.libros_club;
create policy "Quien lo propuso o la creadora lo quita"
  on public.libros_club for delete to authenticated
  using (
    (select auth.uid()) = agregado_por
    or exists (
      select 1 from public.clubes c
      where c.id = libros_club.club_id
        and c.creadora_id = (select auth.uid())
    )
  );

grant select, insert, delete on public.libros_club to authenticated;

-- Para que Supabase vea la tabla nueva enseguida
notify pgrst, 'reload schema';
