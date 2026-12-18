// La página de un club: el libro, quién está dentro y los comentarios.
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { esIdValido, leerPerfil } from "@/lib/perfil";
import { colorDelLibro } from "@/lib/lecturas";
import Portada from "@/components/Portada";
import { faltaLaTabla, haceCuanto } from "@/lib/clubes";
import Navegacion from "@/components/Navegacion";
import {
  borrarClub,
  borrarComentario,
  comentar,
  salirmeDelClub,
  unirmeAlClub,
} from "../acciones";

const MENSAJES_ERROR = {
  comentario: "Tu comentario necesita un texto (máximo 1000 letras).",
  guardar: "No pudimos guardar el cambio. Inténtalo de nuevo en un ratito. 🌷",
};

export default async function PaginaClub({ params, searchParams }) {
  const { id } = await params;
  const { error } = await searchParams;
  if (!esIdValido(id)) notFound();

  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const lectora = data?.claims;
  if (!lectora) redirect("/entrar");

  const { data: club, error: errorClub } = await supabase
    .from("clubes")
    .select("id, nombre, emoji, descripcion, libro_titulo, libro_autora, creadora_id, portada_url")
    .eq("id", id)
    .maybeSingle();

  if (faltaLaTabla(errorClub)) {
    return (
      <main className="pagina">
        <Navegacion />
        <p className="aviso" role="alert">
          Falta crear las tablas de los clubes en Supabase (mira el README). 🛠️
        </p>
      </main>
    );
  }
  if (!club) notFound();

  const [{ data: miembros }, { data: comentarios }, { perfil }] = await Promise.all([
    supabase
      .from("miembros_club")
      .select("lectora_id, perfiles(nombre, avatar)")
      .eq("club_id", id)
      .order("unido_en", { ascending: true }),
    supabase
      .from("comentarios_club")
      .select("id, texto, creado_en, lectora_id, perfiles(nombre, avatar)")
      .eq("club_id", id)
      .order("creado_en", { ascending: true }),
    leerPerfil(supabase, lectora.sub),
  ]);

  const soyMiembro = (miembros ?? []).some((m) => m.lectora_id === lectora.sub);
  const soyCreadora = club.creadora_id === lectora.sub;

  return (
    <main className="pagina">
      <Navegacion />

      <p>
        <Link href="/clubes">← Todos los clubes</Link>
      </p>

      {error && MENSAJES_ERROR[error] && (
        <p className="aviso" role="alert">
          {MENSAJES_ERROR[error]}
        </p>
      )}

      <header className="cabecera-perfil">
        <p className="avatar-grande" aria-hidden="true">
          {club.emoji}
        </p>
        <div>
          <h1 className="titulo-tarjeta">{club.nombre}</h1>
          {club.descripcion && <p>{club.descripcion}</p>}
        </div>
      </header>

      <section
        className="tarjeta tarjeta-ancha libro-del-club"
        style={{ "--color-libro": colorDelLibro(club.libro_titulo) }}
      >
        <div className="libro-club-cabecera">
          <Portada
            titulo={club.libro_titulo}
            autora={club.libro_autora}
            portadaUrl={club.portada_url}
            className="libro-portada-club"
          />
          <div>
            <p className="etiqueta">📖 Estamos leyendo</p>
            <p className="titulo-libro-club">{club.libro_titulo}</p>
            {club.libro_autora && <p>{club.libro_autora}</p>}
          </div>
        </div>

        {soyMiembro ? (
          <div className="acciones-club">
            <span>✨ Estás en este club</span>
            <Link href="/sala" className="boton-secundario">
              Ir a la sala de lectura
            </Link>
            {!soyCreadora && (
              <form action={salirmeDelClub}>
                <input type="hidden" name="club_id" value={club.id} />
                <button type="submit" className="boton-enlace">
                  Salirme del club
                </button>
              </form>
            )}
          </div>
        ) : perfil ? (
          <form action={unirmeAlClub}>
            <input type="hidden" name="club_id" value={club.id} />
            <button type="submit" className="boton-rosa">
              Unirme al club
            </button>
          </form>
        ) : (
          <Link href="/perfil" className="boton-rosa">
            Crear mi perfil para unirme
          </Link>
        )}
      </section>

      <h2 className="estanteria-titulo">
        Lectoras del club ({(miembros ?? []).length})
      </h2>
      <ul className="miembros-club">
        {(miembros ?? []).map((m) => (
          <li key={m.lectora_id}>
            <Link href={`/lectora/${m.lectora_id}`} className="miembro-club">
              <span aria-hidden="true">{m.perfiles?.avatar}</span>{" "}
              {m.perfiles?.nombre}
              {m.lectora_id === club.creadora_id && " 👑"}
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="estanteria-titulo">Comentarios 💬</h2>

      {(comentarios ?? []).length === 0 && (
        <p className="estanteria-vacia">
          Aún no hay comentarios. ¿Qué te está pareciendo el libro?
        </p>
      )}

      <ul className="comentarios">
        {(comentarios ?? []).map((c) => (
          <li key={c.id} className="comentario">
            <span className="avatar-mediano" aria-hidden="true">
              {c.perfiles?.avatar}
            </span>
            <div>
              <p className="comentario-cabecera">
                <Link href={`/lectora/${c.lectora_id}`}>
                  <strong>{c.perfiles?.nombre}</strong>
                </Link>{" "}
                <span className="dato-lectora">· {haceCuanto(c.creado_en)}</span>
              </p>
              <p className="comentario-texto">{c.texto}</p>
              {c.lectora_id === lectora.sub && (
                <form action={borrarComentario}>
                  <input type="hidden" name="club_id" value={club.id} />
                  <input type="hidden" name="id" value={c.id} />
                  <button type="submit" className="boton-enlace">
                    Borrar
                  </button>
                </form>
              )}
            </div>
          </li>
        ))}
      </ul>

      {soyMiembro ? (
        <form className="tarjeta tarjeta-ancha" action={comentar}>
          <input type="hidden" name="club_id" value={club.id} />
          <label htmlFor="texto" className="etiqueta">
            Escribe un comentario
          </label>
          <textarea
            id="texto"
            name="texto"
            required
            maxLength={1000}
            rows={3}
            placeholder="¡No puedo creer lo que pasó en el capítulo 5! 😭"
            className="campo"
          />
          <button type="submit" className="boton-rosa">
            Publicar
          </button>
        </form>
      ) : (
        <p className="estanteria-vacia">Únete al club para comentar. 🌷</p>
      )}

      {soyCreadora && (
        <details className="decorar borrar-club">
          <summary>🗑️ Borrar este club</summary>
          <p>
            Se borrarán el club, sus miembros y todos sus comentarios. No se puede
            deshacer.
          </p>
          <form action={borrarClub}>
            <input type="hidden" name="club_id" value={club.id} />
            <button type="submit" className="boton-secundario">
              Sí, borrar el club
            </button>
          </form>
        </details>
      )}
    </main>
  );
}
