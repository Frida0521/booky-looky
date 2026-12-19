// El perfil público de una lectora: su avatar, su nombre y sus estanterías.
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { esIdValido, leerPerfil } from "@/lib/perfil";
import { leerLecturas } from "@/lib/lecturas";
import Navegacion from "@/components/Navegacion";
import Estanteria from "@/components/Estanteria";
import Avatar from "@/components/Avatar";

export default async function PerfilLectora({ params }) {
  const { id } = await params;
  if (!esIdValido(id)) notFound();

  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/entrar");

  const { perfil } = await leerPerfil(supabase, id);
  if (!perfil) notFound();

  const { lecturas } = await leerLecturas(supabase, id);
  const esMiPerfil = data.claims.sub === id;

  return (
    <main className="pagina">
      <Navegacion />

      <header className="cabecera-perfil">
        <p className="cabecera-avatar">
          <Avatar perfil={perfil} tamano="grande" />
        </p>
        <div>
          <h1 className="titulo-tarjeta">{perfil.nombre}</h1>
          {perfil.libro_favorito && (
            <p>
              Libro favorito: <strong>{perfil.libro_favorito}</strong> 📖
            </p>
          )}
          {esMiPerfil ? (
            <p className="opcional">Así ven tu perfil las demás lectoras. 👀</p>
          ) : (
            <p>
              <Link href={`/mensajes/${id}`} className="boton-secundario boton-como-enlace">
                💌 Enviar mensaje
              </Link>
            </p>
          )}
        </div>
      </header>

      <Estanteria lecturas={lecturas} lectoraId={id} />
    </main>
  );
}
