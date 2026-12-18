// La portada de un libro: la foto real si la tenemos, o el rectángulo de color.
import { colorDelLibro } from "@/lib/lecturas";

export default function Portada({ titulo, autora, portadaUrl, className = "", ...resto }) {
  if (portadaUrl) {
    return (
      <span className={`libro-portada con-foto ${className}`} {...resto}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={portadaUrl} alt={`Portada de ${titulo}`} loading="lazy" />
      </span>
    );
  }
  return (
    <span
      className={`libro-portada ${className}`}
      style={{ background: colorDelLibro(titulo) }}
      {...resto}
    >
      <span className="libro-titulo">{titulo}</span>
      {autora && <span className="libro-autora">{autora}</span>}
    </span>
  );
}
