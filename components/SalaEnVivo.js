"use client";
// La parte "en vivo" de la sala de lectura.
// - Las sesiones (quién lee y desde cuándo) se guardan en la base de datos, así el
//   cronómetro sigue aunque cierres la pestaña, hasta que pulses "Terminar por hoy".
// - Supabase Realtime nos avisa al momento cuando alguien empieza o termina.
// - "Presence" nos dice quién tiene la sala abierta ahora mismo (puntito verde).
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { crearClienteNavegador } from "@/lib/supabase/client";
import { colorDelLibro } from "@/lib/lecturas";
import { empezarSesion, terminarSesion } from "@/app/sala/acciones";
import Avatar from "@/components/Avatar";

const CANAL_PRESENCIA = "sala-de-lectura";

// 3725 segundos → "1:02:05"
function cronometro(desde, ahora) {
  const total = Math.max(0, Math.floor((ahora - new Date(desde)) / 1000));
  const horas = Math.floor(total / 3600);
  const minutos = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const segundos = String(total % 60).padStart(2, "0");
  return `${horas}:${minutos}:${segundos}`;
}

export default function SalaEnVivo({ yo, libros, sesiones, desactivada }) {
  const router = useRouter();
  const [ahora, setAhora] = useState(() => Date.now());
  const [enLaSala, setEnLaSala] = useState(() => new Set());
  const [conexion, setConexion] = useState("conectando"); // conectando | lista | error

  const miSesion = sesiones.find((s) => s.lectora_id === yo.id);

  // El cronómetro: avanza cada segundo
  useEffect(() => {
    const intervalo = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(intervalo);
  }, []);

  // Conexión en vivo con Supabase
  useEffect(() => {
    const supabase = crearClienteNavegador();
    let canales = [];
    let cancelado = false;

    async function conectar() {
      await supabase.realtime.setAuth();
      if (cancelado) return;

      // 1. Cambios en las sesiones: alguien se sentó o terminó → recargamos la lista
      const cambios = supabase
        .channel("sala-cambios")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "sesiones_lectura" },
          () => router.refresh()
        )
        .subscribe((estado) => {
          if (estado === "SUBSCRIBED") setConexion("lista");
          if (estado === "CHANNEL_ERROR" || estado === "TIMED_OUT") setConexion("error");
        });

      // 2. Quién tiene la sala abierta ahora mismo
      const presencia = supabase.channel(CANAL_PRESENCIA, {
        config: { private: true, presence: { key: yo.id } },
      });
      presencia
        .on("presence", { event: "sync" }, () => {
          setEnLaSala(new Set(Object.keys(presencia.presenceState())));
        })
        .subscribe(async (estado) => {
          if (estado === "SUBSCRIBED") await presencia.track({ id: yo.id });
        });

      canales = [cambios, presencia];
    }

    conectar();
    return () => {
      cancelado = true;
      canales.forEach((canal) => supabase.removeChannel(canal));
    };
  }, [yo.id, router]);

  return (
    <>
      <section className="tarjeta tarjeta-ancha">
        {conexion === "error" && (
          <p className="aviso" role="alert">
            No pudimos conectar la sala en vivo. Recarga la página en un ratito. 🌷
          </p>
        )}

        {miSesion ? (
          <div className="mi-sesion">
            <div>
              <p className="etiqueta">📖 Estás leyendo</p>
              <p className="titulo-libro-club">{miSesion.titulo}</p>
              <p className="opcional">
                Puedes cerrar la pestaña: el cronómetro sigue contando hasta que
                pulses «Terminar por hoy». 🕯️
              </p>
            </div>
            <div className="mi-cronometro">
              <p className="cronometro-grande" suppressHydrationWarning>
                {cronometro(miSesion.empezada_en, ahora)}
              </p>
              <form action={terminarSesion}>
                <button type="submit" className="boton-secundario">
                  Terminar por hoy
                </button>
              </form>
            </div>
          </div>
        ) : libros.length === 0 ? (
          <p>
            Para sentarte necesitas un libro en tu estantería de{" "}
            <strong>📖 Leyendo ahora</strong>.{" "}
            <Link href="/biblioteca">Añádelo en tu biblioteca</Link>.
          </p>
        ) : (
          <form className="fila-sala" action={empezarSesion}>
            <div className="campo-con-etiqueta">
              <label htmlFor="lectura_id" className="etiqueta">
                ¿Qué vas a leer?
              </label>
              <select id="lectura_id" name="lectura_id" className="campo">
                {libros.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.titulo}
                    {l.autora ? ` — ${l.autora}` : ""}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="boton-rosa" disabled={desactivada}>
              Sentarme a leer ⏱️
            </button>
          </form>
        )}
      </section>

      <h2 className="estanteria-titulo">Leyendo ahora ({sesiones.length})</h2>

      {sesiones.length === 0 && (
        <p className="estanteria-vacia">
          La sala está tranquila… ¡siéntate tú primero! 🕯️
        </p>
      )}

      <ul className="lista-lectoras">
        {sesiones.map((s) => {
          const conectada = enLaSala.has(s.lectora_id);
          const enlace = s.lectura_id
            ? `/lectora/${s.lectora_id}/libro/${s.lectura_id}`
            : `/lectora/${s.lectora_id}`;
          return (
            <li key={s.id}>
              <Link
                href={enlace}
                className="tarjeta-lectora tarjeta-en-sala"
                style={{ "--color-libro": colorDelLibro(s.titulo) }}
              >
                <Avatar perfil={s.perfiles} />
                <span>
                  <strong>
                    {s.perfiles?.nombre ?? "Una lectora"}
                    {s.lectora_id === yo.id && " (tú)"}
                  </strong>
                  <span className="dato-lectora">📖 {s.titulo}</span>
                  <span className="cronometro" suppressHydrationWarning>
                    ⏱️ {cronometro(s.empezada_en, ahora)}
                  </span>
                  <span className="dato-lectora tiempo-leyendo">
                    {conectada ? (
                      <>
                        <span className="punto-en-vivo" aria-hidden="true" /> en la sala
                      </>
                    ) : (
                      "🌙 pestaña cerrada"
                    )}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
