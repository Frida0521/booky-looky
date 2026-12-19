"use client";
// Los enlaces del menú. Resalta en rosa la página en la que estás.
import Link from "next/link";
import { usePathname } from "next/navigation";

const ENLACES = [
  { href: "/biblioteca", texto: "Mi biblioteca", emoji: "📚" },
  { href: "/sala", texto: "Sala de lectura", emoji: "☕" },
  { href: "/clubes", texto: "Clubes", emoji: "🍓" },
  { href: "/comunidad", texto: "Comunidad", emoji: "🌷" },
  { href: "/mensajes", texto: "Mensajes", emoji: "💌" },
];

export default function EnlacesNav({ sinLeer = 0 }) {
  const ruta = usePathname();

  return (
    <div className="navegacion-enlaces">
      {ENLACES.map(({ href, texto, emoji }) => {
        // "/comunidad" también cuenta como actual en los perfiles de lectoras
        const actual =
          ruta === href ||
          ruta.startsWith(`${href}/`) ||
          (href === "/comunidad" && ruta.startsWith("/lectora/"));
        return (
          <Link
            key={href}
            href={href}
            className="enlace-nav"
            aria-current={actual ? "page" : undefined}
          >
            <span aria-hidden="true">{emoji}</span> {texto}
            {href === "/mensajes" && sinLeer > 0 && (
              <span className="globo-sin-leer" aria-label={`, ${sinLeer} sin leer`}>
                {sinLeer > 9 ? "9+" : sinLeer}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
