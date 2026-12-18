// La página de una lectura: el libro de una lectora y (muy pronto) su visión board.
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { esIdValido, leerPerfil } from "@/lib/perfil";
import { colorDelLibro, nombreEstado } from "@/lib/lecturas";
import Navegacion from "@/components/Navegacion";

export default async function PaginaLectura({ params }) {
  const { id, lecturaId } = await params;
  if (!esIdValido(id) || !esIdValido(lecturaId)) notFound();

  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/entrar");

  const { data: lectura } = await supabase
    .from("lecturas")
    .select("titulo, autora, estado")
    .eq("id", lecturaId)
    .eq("lectora_id", id)
    .maybeSingle();
  if (!lectura) notFound();

  const { perfil } = await leerPerfil(supabase, id);
  const esMia = data.claims.sub === id;

  return (
    <main className="pagina">
      <Navegacion />

      <p>
        <Link href={`/lectora/${id}`}>
          ← {perfil?.avatar} Estantería de {perfil?.nombre ?? "la lectora"}
        </Link>
      </p>

      <article className="tarjeta tarjeta-ancha lectura">
        <div
          className="libro-portada libro-portada-grande"
          style={{ background: colorDelLibro(lectura.titulo) }}
          aria-hidden="true"
        >
          <span className="libro-titulo">{lectura.titulo}</span>
        </div>
        <div>
          <h1 className="titulo-tarjeta">{lectura.titulo}</h1>
          {lectura.autora && <p>de {lectura.autora}</p>}
          <p className="etiqueta-estado">{nombreEstado(lectura.estado)}</p>
        </div>
      </article>

      <section className="tarjeta tarjeta-ancha proximamente">
        <h2 className="estanteria-titulo">✨ Visión board</h2>
        <p>
          Muy pronto, aquí {esMia ? "podrás decorar tu lectura" : `verás la lectura de ${perfil?.nombre}`}{" "}
          con un fondo temático, pines de visión lectora (💡❤️😭🤔🔥) y su
          playlist. 🎧
        </p>
      </section>
    </main>
  );
}
