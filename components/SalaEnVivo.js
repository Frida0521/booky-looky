"use client";
// La parte "en vivo" de la sala: se conecta a Supabase Realtime y muestra,
// al momento, quién está sentada leyendo. No se guarda nada: si cierras la
// pestaña, desapareces de la sala sola.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { crearClienteNavegador } from "@/lib/supabase/client";
import { colorDelLibro } from "@/lib/lecturas";

const CANAL = "sala-de-lectura";

// "hace 5 min", "hace 1 h 20 min"...
function tiempoLeyendo(desde, ahora) {
  const minutos = Math.max(0, Math.floor((ahora - new Date(desde)) / 60000));
  if (minutos < 1) return "acaba de sentarse";
  if (minutos < 60) return `lleva ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return `lleva ${horas} h${resto ? ` ${resto} min` : ""}`;
}

export default function SalaEnVivo({ yo, libros }) {
  const [conexion, setConexion] = useState("conectando"); // conectando | lista | error
  const [lectoras, setLectoras] = useState([]);
  const [libroId, setLibroId] = useState(libros[0]?.id ?? "");
  const [sentada, setSentada] = useState(false);
  const [ahora, setAhora] = useState(() => Date.now());
  const canalRef = useRef(null);

  // Conectarse a la sala al abrir la página (y salir al cerrarla)
  useEffect(() => {
    const supabase = crearClienteNavegador();
    let canal;
    let cancelado = false;

    async function conectar() {
      // La sala es privada: le pasamos a Realtime la sesión de la lectora
      await supabase.realtime.setAuth();
      if (cancelado) return;

      canal = supabase.channel(CANAL, {
        config: { private: true, presence: { key: yo.id } },
      });
      canalRef.current = canal;

      canal
        .on("presence", { event: "sync" }, () => {
          const estado = canal.presenceState();
          const lista = Object.values(estado)
            .map((datos) => datos[datos.length - 1])
            .filter(Boolean)
            .sort((a, b) => new Date(a.desde) - new Date(b.desde));
          setLectoras(lista);
        })
        .subscribe((estado) => {
          if (estado === "SUBSCRIBED") setConexion("lista");
          if (estado === "CHANNEL_ERROR" || estado === "TIMED_OUT")
            setConexion("error");
        });
    }

    conectar();
    return () => {
      cancelado = true;
      canalRef.current = null;
      if (canal) supabase.removeChannel(canal);
    };
  }, [yo.id]);

  // El reloj de "lleva X min" se actualiza cada medio minuto
  useEffect(() => {
    const intervalo = setInterval(() => setAhora(Date.now()), 30000);
    return () => clearInterval(intervalo);
  }, []);

  async function sentarme(evento) {
    evento.preventDefault();
    const libro = libros.find((l) => l.id === libroId);
    if (!canalRef.current || !libro) return;
    await canalRef.current.track({
      id: yo.id,
      nombre: yo.nombre,
      avatar: yo.avatar,
      libro,
      desde: new Date().toISOString(),
    });
    setSentada(true);
  }

  async function levantarme() {
    await canalRef.current?.untrack();
    setSentada(false);
  }

  return (
    <>
      <section className="tarjeta tarjeta-ancha">
        {conexion === "error" && (
          <p className="aviso" role="alert">
            No pudimos abrir la sala. Si es la primera vez, falta ejecutar el
            SQL de la sala en Supabase (mira el README). Si no, recarga la
            página en un ratito. 🌷
          </p>
        )}

        {libros.length === 0 ? (
          <p>
            Para sentarte necesitas un libro en tu estantería de{" "}
            <strong>📖 Leyendo ahora</strong>.{" "}
            <Link href="/biblioteca">Añádelo en tu biblioteca</Link>.
          </p>
        ) : sentada ? (
          <div className="sentada">
            <p>
              Estás leyendo{" "}
              <strong>{libros.find((l) => l.id === libroId)?.titulo}</strong>.
              Deja esta pestaña abierta mientras lees. 📖✨
            </p>
            <button type="button" className="boton-secundario" onClick={levantarme}>
              Terminar por hoy
            </button>
          </div>
        ) : (
          <form className="fila-sala" onSubmit={sentarme}>
            <div className="campo-con-etiqueta">
              <label htmlFor="libro" className="etiqueta">
                ¿Qué vas a leer?
              </label>
              <select
                id="libro"
                className="campo"
                value={libroId}
                onChange={(e) => setLibroId(e.target.value)}
              >
                {libros.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.titulo}
                    {l.autora ? ` — ${l.autora}` : ""}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="boton-rosa"
              disabled={conexion !== "lista"}
            >
              {conexion === "conectando" ? "Abriendo la sala…" : "Sentarme a leer"}
            </button>
          </form>
        )}
      </section>

      <h2 className="estanteria-titulo">
        Leyendo ahora {conexion === "lista" && `(${lectoras.length})`}
      </h2>

      {conexion === "lista" && lectoras.length === 0 && (
        <p className="estanteria-vacia">
          La sala está tranquila… ¡siéntate tú primero! 🕯️
        </p>
      )}

      <ul className="lista-lectoras">
        {lectoras.map((l) => (
          <li key={l.id}>
            <Link
              href={`/lectora/${l.id}/libro/${l.libro?.id}`}
              className="tarjeta-lectora tarjeta-en-sala"
              style={{ "--color-libro": colorDelLibro(l.libro?.titulo ?? "") }}
            >
              <span className="avatar-mediano" aria-hidden="true">
                {l.avatar}
              </span>
              <span>
                <strong>
                  {l.nombre}
                  {l.id === yo.id && " (tú)"}
                </strong>
                <span className="dato-lectora">📖 {l.libro?.titulo}</span>
                <span className="dato-lectora tiempo-leyendo">
                  <span className="punto-en-vivo" aria-hidden="true" />{" "}
                  {tiempoLeyendo(l.desde, ahora)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
