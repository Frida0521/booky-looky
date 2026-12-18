// Conversación privada con una lectora.
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { esIdValido, leerPerfil } from "@/lib/perfil";
import Navegacion from "@/components/Navegacion";
import Avatar from "@/components/Avatar";
import Chat from "@/components/Chat";
import {
  bloquear,
  borrarMensajePrivado,
  desbloquear,
  enviarMensajePrivado,
} from "../acciones";

const ERRORES = {
  enviar: "No pudimos enviar tu mensaje. Inténtalo de nuevo en un ratito. 💬",
  bloqueo: "No puedes escribir en esta conversación. 🌙",
};

export default async function Conversacion({ params, searchParams }) {
  const { id } = await params;
  const { error: codigoError } = await searchParams;
  if (!esIdValido(id)) notFound();

  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const yo = data?.claims;
  if (!yo) redirect("/entrar");
  if (yo.sub === id) redirect("/mensajes");

  const { perfil: otra } = await leerPerfil(supabase, id);
  if (!otra) notFound();

  // Los mensajes que me mandó y aún no había visto: ahora sí los vi
  await supabase
    .from("mensajes_privados")
    .update({ leido_en: new Date().toISOString() })
    .eq("de_id", id)
    .eq("para_id", yo.sub)
    .is("leido_en", null);

  const [{ data: recientes, error }, { data: bloqueo }] = await Promise.all([
    supabase
      .from("mensajes_privados")
      .select("id, de_id, texto, creado_en, leido_en")
      .or(`and(de_id.eq.${yo.sub},para_id.eq.${id}),and(de_id.eq.${id},para_id.eq.${yo.sub})`)
      .order("creado_en", { ascending: false })
      .limit(100),
    supabase
      .from("bloqueos")
      .select("bloqueada_id")
      .eq("bloqueadora_id", yo.sub)
      .eq("bloqueada_id", id)
      .maybeSingle(),
  ]);
  const yoLaBloquee = Boolean(bloqueo);

  // El Chat necesita saber quién escribió cada mensaje
  const otraConId = { id, ...otra };
  const mensajes = (recientes ?? []).toReversed().map((m) => ({
    ...m,
    autora: m.de_id === yo.sub ? { id: yo.sub } : otraConId,
    leido: Boolean(m.leido_en),
  }));

  return (
    <main className="pagina">
      <Navegacion />
      <p>
        <Link href="/mensajes">← Todos mis mensajes</Link>
      </p>

      <section className="tarjeta tarjeta-ancha">
        <header className="cabecera-conversacion">
          <Link href={`/lectora/${id}`} className="cabecera-conversacion-quien">
            <Avatar perfil={otra} />
            <strong>{otra.nombre}</strong>
          </Link>
          <form action={yoLaBloquee ? desbloquear : bloquear}>
            <input type="hidden" name="para_id" value={id} />
            <button type="submit" className="boton-enlace">
              {yoLaBloquee ? "Desbloquear" : "🚫 Bloquear"}
            </button>
          </form>
        </header>

        {ERRORES[codigoError] && (
          <p className="aviso" role="alert">
            {ERRORES[codigoError]}
          </p>
        )}

        {error ? (
          <p className="aviso" role="alert">
            Falta preparar los mensajes en Supabase (mira el README). 🛠️
          </p>
        ) : (
          <>
            {yoLaBloquee && (
              <p className="aviso">
                Bloqueaste a {otra.nombre}: no puede escribirte, y tú tampoco a ella.
              </p>
            )}
            <Chat
              mensajes={mensajes}
              yoId={yo.sub}
              tabla="mensajes_privados"
              enviar={enviarMensajePrivado}
              borrar={borrarMensajePrivado}
              camposOcultos={{ para_id: id }}
              mostrarNombres={false}
              desactivado={yoLaBloquee}
              placeholder={`Escríbele a ${otra.nombre}…`}
              vacio={`Este es el comienzo de tu conversación con ${otra.nombre}. ¡Salúdala! 👋`}
            />
          </>
        )}
      </section>
    </main>
  );
}
