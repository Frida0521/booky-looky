"use client";
// "🎶 Música para leer" en la sala: cada lectora elige su música (lofi, piano, jazz…)
// o pega un enlace de YouTube o Spotify. Solo suena para ella, y la web
// recuerda su elección en este dispositivo para la próxima vez.
import { useState, useSyncExternalStore } from "react";
import { reproductorDe } from "@/lib/tablero";

// Música sugerida: videos largos (de 2 a 12 horas), no directos, porque los
// directos desaparecen cuando termina la transmisión. Se repiten solos al acabar.
// Si alguno deja de funcionar, se cambia aquí: el id es lo que va tras "watch?v=".
const DE_YOUTUBE = (id) => `https://www.youtube.com/watch?v=${id}`;
export const MUSICA_SUGERIDA = [
  { emoji: "☕", nombre: "Lofi para leer", id: "8gJ716dhStg" },
  { emoji: "🎹", nombre: "Piano tranquilo", id: "eit2nlhDVMk" },
  { emoji: "🌧️", nombre: "Lluvia y jazz", id: "TpiGpKWhkpg" },
  { emoji: "🎷", nombre: "Café jazz", id: "NJuSStkIZBg" },
  { emoji: "🌙", nombre: "Lofi de noche", id: "UJs6__K7gSY" },
].map((m) => ({ ...m, enlace: DE_YOUTUBE(m.id) }));

// Sugerencias antiguas que ya no funcionan: si alguien las tenía guardadas, se olvidan
const RETIRADAS = ["jfKfPfyJRdk", "rUxyKA_-grg", "4xDzrJKXOOY"].map(DE_YOUTUBE);

// La elección se guarda en el navegador (localStorage)
const CLAVE = "booky-looky-musica";
const avisos = new Set();
const guardada = {
  leer: () => {
    try {
      return localStorage.getItem(CLAVE) ?? "";
    } catch {
      return "";
    }
  },
  cambiar: (enlace) => {
    try {
      if (enlace) localStorage.setItem(CLAVE, enlace);
      else localStorage.removeItem(CLAVE);
    } catch {
      // Si el navegador no deja guardar, la música suena igual
    }
    avisos.forEach((aviso) => aviso());
  },
  escuchar: (aviso) => {
    avisos.add(aviso);
    return () => avisos.delete(aviso);
  },
};

export default function MusicaParaLeer() {
  const enlaceGuardado = useSyncExternalStore(guardada.escuchar, guardada.leer, () => "");
  const enlace = RETIRADAS.includes(enlaceGuardado) ? "" : enlaceGuardado;
  const [error, setError] = useState(false);
  const reproductor = enlace ? reproductorDe(enlace) : null;
  const sugerida = MUSICA_SUGERIDA.find((m) => m.enlace === enlace);
  // Las sugeridas vuelven a empezar solas cuando terminan
  const src = sugerida
    ? `${reproductor.src}?loop=1&playlist=${sugerida.id}`
    : reproductor?.src;

  function ponerEnlace(evento) {
    evento.preventDefault();
    const texto = new FormData(evento.currentTarget).get("enlace")?.toString().trim() ?? "";
    if (!reproductorDe(texto)) {
      setError(true);
      return;
    }
    setError(false);
    guardada.cambiar(texto);
    evento.currentTarget.reset();
  }

  return (
    <section className="tarjeta tarjeta-ancha" id="musica" aria-labelledby="titulo-musica">
      <h2 id="titulo-musica" className="estanteria-titulo">
        🎶 Música para leer
      </h2>
      <p className="opcional">
        Elige música tranquila o pega tu propio enlace. Solo suena para ti, y se queda
        guardada para la próxima vez.
      </p>

      <div className="musica-sugerida" role="group" aria-label="Música sugerida">
        {MUSICA_SUGERIDA.map((m) => (
          <button
            key={m.enlace}
            type="button"
            className={m.enlace === enlace ? "chip-musica elegida" : "chip-musica"}
            aria-pressed={m.enlace === enlace}
            onClick={() => {
              setError(false);
              guardada.cambiar(m.enlace);
            }}
          >
            {m.emoji} {m.nombre}
          </button>
        ))}
      </div>

      <form className="musica-enlace" onSubmit={ponerEnlace}>
        <label htmlFor="enlace-musica" className="solo-lectores">
          Enlace de YouTube o Spotify
        </label>
        <input
          id="enlace-musica"
          name="enlace"
          type="url"
          required
          placeholder="Pega un enlace de YouTube o Spotify 🎧"
          className="campo"
        />
        <button type="submit" className="boton-secundario">
          Poner
        </button>
      </form>
      {error && (
        <p className="aviso" role="alert">
          Ese enlace no lo reconocemos. Prueba con uno de YouTube (un video, un directo o
          una lista) o de Spotify (una playlist, álbum o canción).
        </p>
      )}

      {reproductor && (
        <div className="musica-sonando">
          <p className="etiqueta">
            Sonando: {sugerida ? `${sugerida.emoji} ${sugerida.nombre}` : "🎵 Tu música"}{" "}
            <button type="button" className="boton-enlace" onClick={() => guardada.cambiar("")}>
              Quitar música
            </button>
          </p>
          <iframe
            key={src}
            className={`reproductor reproductor-${reproductor.tipo}`}
            src={src}
            title="Música para leer"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
    </section>
  );
}
