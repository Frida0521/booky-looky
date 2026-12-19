"use client";
// Los enlaces del menú. Resalta en rosa la página en la que estás.
import Link from "next/link";
import BotonTema from "@/components/BotonTema";
import { usePathname } from "next/navigation";

const ENLACES = [
  { href: "/novedades", texto: "Novedades" },
  { href: "/biblioteca", texto: "Mi biblioteca" },
  { href: "/sala", texto: "Sala de lectura" },
  { href: "/clubes", texto: "Clubes" },
  { href: "/comunidad", texto: "Comunidad" },
  { href: "/mensajes", texto: "Mensajes" },
];

export default function EnlacesNav({ sinLeer = 0 }) {
  const ruta = usePathname();

  return (
    <div className="navegacion-enlaces">
      {ENLACES.map(({ href, texto }) => {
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
            {texto}
            {href === "/mensajes" && sinLeer > 0 && (
              <span className="globo-sin-leer" aria-label={`, ${sinLeer} sin leer`}>
                {sinLeer > 9 ? "9+" : sinLeer}
              </span>
            )}
          </Link>
        );
      })}
      <BotonTema corto className="enlace-nav" />
    </div>
  );
}
