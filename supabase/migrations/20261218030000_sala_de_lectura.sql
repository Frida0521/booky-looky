-- Sala de lectura en vivo: permisos para ver quién está leyendo ahora mismo.
-- No crea tablas: la sala usa "Realtime Presence" de Supabase (nada se guarda).
-- Estas reglas dicen que SOLO las lectoras con sesión pueden entrar a la sala
-- y ver quién más está ahí.
-- Cómo usarla: copia todo este archivo en Supabase → SQL Editor y pulsa "Run".
-- Se puede ejecutar más de una vez sin problema.

drop policy if exists "Lectoras con sesión ven la sala" on realtime.messages;
create policy "Lectoras con sesión ven la sala"
  on realtime.messages for select
  to authenticated
  using (
    (select realtime.topic()) = 'sala-de-lectura'
    and realtime.messages.extension = 'presence'
  );

drop policy if exists "Lectoras con sesión se sientan en la sala" on realtime.messages;
create policy "Lectoras con sesión se sientan en la sala"
  on realtime.messages for insert
  to authenticated
  with check (
    (select realtime.topic()) = 'sala-de-lectura'
    and realtime.messages.extension = 'presence'
  );
