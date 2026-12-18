// El menú de arriba de las páginas de la comunidad.
import Link from "next/link";
import Logo from "@/components/Logo";

export default function Navegacion() {
  return (
    <nav className="navegacion" aria-label="Menú principal">
      <Link href="/biblioteca" className="logo">
        <Logo />
      </Link>
      <div className="navegacion-enlaces">
        <Link href="/biblioteca">Mi biblioteca</Link>
        <Link href="/sala">Sala de lectura</Link>
        <Link href="/clubes">Clubes</Link>
        <Link href="/comunidad">Comunidad</Link>
      </div>
    </nav>
  );
}
