"use client";
// La fecha de hoy en la zona horaria de quien mira (como en la portada de un periódico).
import { useSyncExternalStore } from "react";

const nadaQueEscuchar = () => () => {};

export default function FechaDeHoy() {
  const enNavegador = useSyncExternalStore(nadaQueEscuchar, () => true, () => false);
  if (!enNavegador) return <span>Edición de hoy</span>;
  const fecha = new Intl.DateTimeFormat("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  return <span>{fecha.charAt(0).toUpperCase() + fecha.slice(1)}</span>;
}
