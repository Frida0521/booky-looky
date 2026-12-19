// La página de un club: el libro, quién está dentro y los comentarios.
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { esIdValido, leerPerfil } from "@/lib/perfil";
import { colorDelLibro } from "@/lib/lecturas";
import Portada from "@/components/Portada";
import { faltaLaTabla, haceCuanto } from "@/lib/clubes";
import Navegacion from "@/components/Navegacion";
import Avatar from "@/components/Avatar";
import BuscadorLibro from "@/components/BuscadorLibro";
import {
  borrarClub,
  borrarComentario,
  comentar,
  empezarLibro,
  proponerLibro,
  quitarLibro,
  salirmeDelClub,
  unirmeAlClub,
} from "../acciones";

const MENSAJES_ERROR = {
  comentario: "Tu comentario necesita un texto (máximo 1000 letras).",
  guardar: "No pudimos guardar el cambio. Inténtalo de nuevo en un ratito. 🌷",
  libro: "El libro necesita un título (máximo 150 letras).",
};

export default async function PaginaClub({ params, searchParams }) {
  const { id } = await params;
  const { error, nuevo } = await searchParams;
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

  const [
    { data: miembros },
    { data: comentarios },
    { perfil },
    { data: librosClub, error: errorLibros },
  ] = await Promise.all([
    supabase
      .from("miembros_club")
      .select("lectora_id, perfiles(nombre, avatar, foto_url)")
      .eq("club_id", id)
      .order("unido_en", { ascending: true }),
    supabase
      .from("comentarios_club")
      .select("id, texto, creado_en, lectora_id, perfiles(nombre, avatar, foto_url)")
      .eq("club_id", id)
      .order("creado_en", { ascending: true }),
    leerPerfil(supabase, lectora.sub),
    supabase
      .from("libros_club")
      .select("id, titulo, autora, portada_url, estado, agregado_por, creado_en, terminado_en, perfiles(nombre)")
      .eq("club_id", id)
      .order("creado_en", { ascending: true }),
  ]);
  const proximos = (librosClub ?? []).filter((l) => l.estado === "siguiente");
  const leidos = (librosClub ?? [])
    .filter((l) => l.estado === "leido")
    .toSorted((a, b) => (b.terminado_en ?? "").localeCompare(a.terminado_en ?? ""));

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

      {nuevo && (
        <p className="aviso aviso-feliz" role="status">
          ¡Libro nuevo! 🎉 El anterior ya está en «Ya leímos».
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

      {!errorLibros && (
        <section className="tarjeta tarjeta-ancha" id="libros" aria-labelledby="titulo-libros">
          <h2 id="titulo-libros" className="estanteria-titulo">
            ⏭️ Próximos libros
          </h2>
          {proximos.length === 0 ? (
            <p className="estanteria-vacia">
              Aún no hay próximos libros.
              {soyMiembro ? " ¡Propón el siguiente! 🌱" : ""}
            </p>
          ) : (
            <ol className="libros-club">
              {proximos.map((l) => (
                <li key={l.id} className="libro-club">
                  <Portada
                    titulo={l.titulo}
                    autora={l.autora}
                    portadaUrl={l.portada_url}
                    className="libro-club-portada"
                  />
                  <div className="libro-club-datos">
                    <strong>{l.titulo}</strong>
                    {l.autora && <span>{l.autora}</span>}
                    <span className="dato-lectora">
                      Lo propuso {l.agregado_por === lectora.sub ? "tú" : l.perfiles?.nombre}
                    </span>
                    <div className="libro-club-botones">
                      {soyCreadora && (
                        <form action={empezarLibro}>
                          <input type="hidden" name="club_id" value={club.id} />
                          <input type="hidden" name="id" value={l.id} />
                          <button type="submit" className="boton-secundario">
                            📖 Empezar a leerlo
                          </button>
                        </form>
                      )}
                      {(soyCreadora || l.agregado_por === lectora.sub) && (
                        <form action={quitarLibro}>
                          <input type="hidden" name="club_id" value={club.id} />
                          <input type="hidden" name="id" value={l.id} />
                          <button type="submit" className="boton-enlace">
                            Quitar
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}

          {soyCreadora && proximos.length > 0 && (
            <p className="opcional">
              Cuando terminen «{club.libro_titulo}», pulsa «📖 Empezar a leerlo» en el
              siguiente: el actual pasará a «Ya leímos».
            </p>
          )}

          {soyMiembro && (
            <form action={proponerLibro} className="proponer-libro">
              <input type="hidden" name="club_id" value={club.id} />
              <p className="etiqueta">Proponer un libro</p>
              <div className="fila-formulario fila-dos">
                <BuscadorLibro placeholderTitulo="Mujercitas" placeholderAutora="Louisa May Alcott" />
              </div>
              <button type="submit" className="boton-rosa">
                Añadir a próximos
              </button>
            </form>
          )}

          {leidos.length > 0 && (
            <>
              <h2 className="estanteria-titulo">✅ Ya leímos ({leidos.length})</h2>
              <ol className="libros-club libros-club-leidos">
                {leidos.map((l) => (
                  <li key={l.id} className="libro-club">
                    <Portada
                      titulo={l.titulo}
                      autora={l.autora}
                      portadaUrl={l.portada_url}
                      className="libro-club-portada"
                    />
                    <div className="libro-club-datos">
                      <strong>{l.titulo}</strong>
                      {l.autora && <span>{l.autora}</span>}
                      {l.terminado_en && (
                        <span className="dato-lectora">
                          Terminado {haceCuanto(l.terminado_en)}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      )}

      <h2 className="estanteria-titulo">
        Lectoras del club ({(miembros ?? []).length})
      </h2>
      <ul className="miembros-club">
        {(miembros ?? []).map((m) => (
          <li key={m.lectora_id}>
            <Link href={`/lectora/${m.lectora_id}`} className="miembro-club">
              <Avatar perfil={m.perfiles} tamano="chico" />{" "}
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
            <Avatar perfil={c.perfiles} />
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
