"use client";
// El botón para cambiar entre el modo de día y el modo nocturno.
// Lo que eliges se guarda en tu navegador (localStorage) y se recuerda.
import { useSyncExternalStore } from "react";

const CLAVE = "booky-looky-tema";
const EVENTO = "booky-looky-tema";

function suscribirse(avisar) {
  window.addEventListener(EVENTO, avisar);
  return () => window.removeEventListener(EVENTO, avisar);
}

const temaActual = () => document.documentElement.dataset.tema ?? "dia";

export default function BotonTema({ className = "", corto = false }) {
  // En el servidor no sabemos el tema: mostramos el de día
  const tema = useSyncExternalStore(suscribirse, temaActual, () => "dia");
  const esNoche = tema === "noche";

  function cambiar() {
    const nuevo = esNoche ? "dia" : "noche";
    if (nuevo === "noche") document.documentElement.dataset.tema = "noche";
    else delete document.documentElement.dataset.tema;
    try {
      localStorage.setItem(CLAVE, nuevo);
    } catch {
      // Si el navegador no deja guardar, el cambio dura hasta recargar
    }
    window.dispatchEvent(new Event(EVENTO));
  }

  const texto = esNoche ? "Modo de día" : "Modo nocturno";

  return (
    <button
      type="button"
      onClick={cambiar}
      className={`boton-tema ${className}`}
      aria-label={corto ? texto : undefined}
      title={texto}
    >
      <span aria-hidden="true">{esNoche ? "☀️" : "🌙"}</span>
      {!corto && ` ${texto}`}
    </button>
  );
}
