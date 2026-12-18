// El menú de arriba de las páginas de la comunidad.
// Junto a "Mensajes" sale un globito con los mensajes privados sin leer.
import Link from "next/link";
import Logo from "@/components/Logo";
import { crearClienteServidor } from "@/lib/supabase/server";

async function contarSinLeer() {
  try {
    const supabase = await crearClienteServidor();
    const { data } = await supabase.auth.getClaims();
    if (!data?.claims) return 0;
    const { count, error } = await supabase
      .from("mensajes_privados")
      .select("id", { count: "exact", head: true })
      .eq("para_id", data.claims.sub)
      .is("leido_en", null);
    return error ? 0 : (count ?? 0);
  } catch {
    return 0; // si algo falla, el menú se ve igual, solo sin globito
  }
}

export default async function Navegacion() {
  const sinLeer = await contarSinLeer();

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
        <Link href="/mensajes">
          Mensajes
          {sinLeer > 0 && (
            <span className="globo-sin-leer" aria-label={`, ${sinLeer} sin leer`}>
              {sinLeer > 9 ? "9+" : sinLeer}
            </span>
          )}
        </Link>
      </div>
    </nav>
  );
}
