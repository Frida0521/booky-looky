// "Comunidad": todas las lectoras de Booky Looky. Pulsa una para ver su perfil.
import Link from "next/link";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import Navegacion from "@/components/Navegacion";
import Avatar from "@/components/Avatar";

export default async function Comunidad() {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/entrar");

  const { data: perfiles } = await supabase
    .from("perfiles")
    .select("id, nombre, avatar, foto_url, libro_favorito")
    .order("creado_en", { ascending: true });

  return (
    <main className="pagina">
      <Navegacion />
      <h1 className="titulo-tarjeta">Comunidad 👭</h1>
      <p>Las lectoras de Booky Looky. Entra a su perfil para ver qué están leyendo.</p>

      <ul className="lista-lectoras">
        {(perfiles ?? []).map((p) => (
          <li key={p.id}>
            <Link href={`/lectora/${p.id}`} className="tarjeta-lectora">
              <Avatar perfil={p} />
              <span>
                <strong>{p.nombre}</strong>
                {p.libro_favorito && (
                  <span className="dato-lectora">❤️ {p.libro_favorito}</span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
