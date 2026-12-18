-- Clubes de lectura: grupos de lectoras que leen el mismo libro y comentan.
-- Cómo usarla: copia todo este archivo en Supabase → SQL Editor y pulsa "Run".
-- Se puede ejecutar más de una vez sin problema.

-- 1. Los clubes
create table if not exists public.clubes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 1 and 60),
  emoji text not null default '📚'
    check (emoji in ('📚', '🌙', '🍓', '☕', '🌿', '🕯️', '🦋', '🌊')),
  descripcion text check (char_length(descripcion) <= 300),
  libro_titulo text not null check (char_length(libro_titulo) between 1 and 150),
  libro_autora text check (char_length(libro_autora) <= 100),
  -- Quién lo creó (solo ella lo puede editar o borrar)
  creadora_id uuid not null default auth.uid()
    references public.perfiles (id) on delete cascade,
  creado_en timestamptz not null default now()
);

-- 2. Quién está en cada club
create table if not exists public.miembros_club (
  club_id uuid not null references public.clubes (id) on delete cascade,
  lectora_id uuid not null default auth.uid()
    references public.perfiles (id) on delete cascade,
  unido_en timestamptz not null default now(),
  primary key (club_id, lectora_id)
);

create index if not exists miembros_club_lectora_id_idx on public.miembros_club (lectora_id);

-- 3. Los comentarios de cada club
create table if not exists public.comentarios_club (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubes (id) on delete cascade,
  lectora_id uuid not null default auth.uid()
    references public.perfiles (id) on delete cascade,
  texto text not null check (char_length(texto) between 1 and 1000),
  creado_en timestamptz not null default now()
);

create index if not exists comentarios_club_club_id_idx on public.comentarios_club (club_id);

-- Seguridad (RLS)
alter table public.clubes enable row level security;
alter table public.miembros_club enable row level security;
alter table public.comentarios_club enable row level security;

-- Clubes: todas las lectoras con sesión los ven; cada una crea, edita y borra los suyos.
drop policy if exists "Lectoras con sesión ven los clubes" on public.clubes;
create policy "Lectoras con sesión ven los clubes"
  on public.clubes for select to authenticated using (true);

drop policy if exists "Cada lectora crea sus clubes" on public.clubes;
create policy "Cada lectora crea sus clubes"
  on public.clubes for insert to authenticated
  with check ((select auth.uid()) = creadora_id);

drop policy if exists "La creadora edita su club" on public.clubes;
create policy "La creadora edita su club"
  on public.clubes for update to authenticated
  using ((select auth.uid()) = creadora_id)
  with check ((select auth.uid()) = creadora_id);

drop policy if exists "La creadora borra su club" on public.clubes;
create policy "La creadora borra su club"
  on public.clubes for delete to authenticated
  using ((select auth.uid()) = creadora_id);

-- Miembros: todas ven quién está; cada una se une o se sale ella misma.
drop policy if exists "Lectoras con sesión ven los miembros" on public.miembros_club;
create policy "Lectoras con sesión ven los miembros"
  on public.miembros_club for select to authenticated using (true);

drop policy if exists "Cada lectora se une a un club" on public.miembros_club;
create policy "Cada lectora se une a un club"
  on public.miembros_club for insert to authenticated
  with check ((select auth.uid()) = lectora_id);

drop policy if exists "Cada lectora se sale de un club" on public.miembros_club;
create policy "Cada lectora se sale de un club"
  on public.miembros_club for delete to authenticated
  using ((select auth.uid()) = lectora_id);

-- Comentarios: todas los leen; solo las miembros del club comentan; cada una borra los suyos.
drop policy if exists "Lectoras con sesión leen los comentarios" on public.comentarios_club;
create policy "Lectoras con sesión leen los comentarios"
  on public.comentarios_club for select to authenticated using (true);

drop policy if exists "Las miembros comentan en su club" on public.comentarios_club;
create policy "Las miembros comentan en su club"
  on public.comentarios_club for insert to authenticated
  with check (
    (select auth.uid()) = lectora_id
    and exists (
      select 1 from public.miembros_club m
      where m.club_id = comentarios_club.club_id
        and m.lectora_id = (select auth.uid())
    )
  );

drop policy if exists "Cada lectora borra sus comentarios" on public.comentarios_club;
create policy "Cada lectora borra sus comentarios"
  on public.comentarios_club for delete to authenticated
  using ((select auth.uid()) = lectora_id);

grant select, insert, update, delete on public.clubes to authenticated;
grant select, insert, delete on public.miembros_club to authenticated;
grant select, insert, delete on public.comentarios_club to authenticated;
