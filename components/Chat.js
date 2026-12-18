"use client";
// Un chat reutilizable: lo usan el chat grupal de la sala y los mensajes 1 a 1.
// - Los mensajes llegan "en vivo": Supabase Realtime avisa cuando hay uno nuevo
//   y recargamos la lista.
// - Enter envía; Mayúsculas + Enter hace un salto de línea.
import { useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { crearClienteNavegador } from "@/lib/supabase/client";
import Avatar from "@/components/Avatar";

const nadaQueEscuchar = () => () => {};
function useEnNavegador() {
  return useSyncExternalStore(nadaQueEscuchar, () => true, () => false);
}

export default function Chat({
  mensajes,
  yoId,
  tabla, // la tabla de Supabase que escuchamos en vivo
  enviar, // acción del servidor para enviar
  borrar, // acción del servidor para borrar un mensaje propio
  camposOcultos = {}, // datos extra que van con cada mensaje (por ejemplo, para quién)
  mostrarNombres = true,
  placeholder = "Escribe un mensaje…",
  desactivado = false,
  vacio = "Todavía no hay mensajes. ¡Saluda! 👋",
}) {
  const router = useRouter();
  const enNavegador = useEnNavegador();
  const lista = useRef(null);
  const formulario = useRef(null);

  // Escuchamos los cambios de la tabla para ver los mensajes nuevos al momento
  useEffect(() => {
    const supabase = crearClienteNavegador();
    let canal;
    let cancelado = false;
    (async () => {
      await supabase.realtime.setAuth();
      if (cancelado) return;
      canal = supabase
        .channel(`chat-${tabla}`)
        .on("postgres_changes", { event: "*", schema: "public", table: tabla }, () =>
          router.refresh()
        )
        .subscribe();
    })();
    return () => {
      cancelado = true;
      if (canal) supabase.removeChannel(canal);
    };
  }, [tabla, router]);

  // Bajamos al último mensaje cuando llega uno nuevo
  useEffect(() => {
    if (lista.current) lista.current.scrollTop = lista.current.scrollHeight;
  }, [mensajes.length]);

  const hora = new Intl.DateTimeFormat("es", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="chat">
      <ol className="chat-mensajes" ref={lista} aria-live="polite">
        {mensajes.length === 0 && <li className="chat-vacio">{vacio}</li>}
        {mensajes.map((m) => {
          const mio = m.autora?.id === yoId;
          return (
            <li key={m.id} className={mio ? "chat-mensaje chat-mio" : "chat-mensaje"}>
              {!mio && mostrarNombres && (
                <Link href={`/lectora/${m.autora?.id}`} className="chat-avatar">
                  <Avatar perfil={m.autora} tamano="chico" />
                </Link>
              )}
              <div className="chat-burbuja">
                {!mio && mostrarNombres && (
                  <p className="chat-nombre">{m.autora?.nombre ?? "Una lectora"}</p>
                )}
                <p className="chat-texto">{m.texto}</p>
                <p className="chat-hora" suppressHydrationWarning>
                  {enNavegador ? hora.format(new Date(m.creado_en)) : ""}
                  {mio && m.leido !== undefined && (m.leido ? " · ✓✓ leído" : " · ✓ enviado")}
                </p>
                {mio && (
                  <form action={borrar} className="chat-borrar">
                    <input type="hidden" name="id" value={m.id} />
                    {Object.entries(camposOcultos).map(([nombre, valor]) => (
                      <input key={nombre} type="hidden" name={nombre} value={valor} />
                    ))}
                    <button type="submit" aria-label="Borrar mi mensaje" title="Borrar">
                      🗑️
                    </button>
                  </form>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <form ref={formulario} action={enviar} className="chat-escribir">
        {Object.entries(camposOcultos).map(([nombre, valor]) => (
          <input key={nombre} type="hidden" name={nombre} value={valor} />
        ))}
        <label htmlFor={`texto-${tabla}`} className="solo-lectores">
          Tu mensaje
        </label>
        <textarea
          id={`texto-${tabla}`}
          name="texto"
          required
          maxLength={1000}
          rows={1}
          placeholder={placeholder}
          className="campo chat-campo"
          disabled={desactivado}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              formulario.current?.requestSubmit();
            }
          }}
        />
        <button type="submit" className="boton-rosa chat-enviar" disabled={desactivado}>
          Enviar
        </button>
      </form>
    </div>
  );
}
