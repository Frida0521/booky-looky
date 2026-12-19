// "El Diario de Booky Looky": la primera pantalla al entrar. Como la portada de
// un periódico: qué empezaron y terminaron de leer las lectoras, quién está en
// la sala, los clubes nuevos y lecturas de internet que recomiendan.
import Link from "next/link";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { leerPerfil } from "@/lib/perfil";
import { haceCuanto } from "@/lib/clubes";
import { sitioDe } from "@/lib/periodico";
import Navegacion from "@/components/Navegacion";
import Avatar from "@/components/Avatar";
import Portada from "@/components/Portada";
import FechaDeHoy from "@/components/FechaDeHoy";
import { borrarLecturaWeb, compartirLecturaWeb } from "./acciones";

const MENSAJES_ERROR = {
  datos:
    "Revisa la lectura: hace falta un enlace que empiece por https:// y un título (máx. 200 letras).",
  guardar: "No pudimos compartir la lectura. Inténtalo de nuevo en un ratito. 🌷",
};

const LIBRO = "id, titulo, autora, portada_url, estado_desde, lectora_id, perfiles(nombre, avatar, foto_url)";

// Las sesiones de la sala que empezaron hace menos de 12 h (como en la sala)
function haceDoceHoras(ahora = Date.now()) {
  return new Date(ahora - 12 * 60 * 60 * 1000).toISOString();
}

export default async function Periodico({ searchParams }) {
  const { error, compartida } = await searchParams;

  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const lectora = data?.claims;
  if (!lectora) redirect("/entrar");

  const [
    { perfil },
    { data: empezaron, error: errorLibros },
    { data: terminaron },
    { data: lecturasWeb, error: errorWeb },
    { count: enLaSala },
    { data: clubesNuevos },
  ] = await Promise.all([
    leerPerfil(supabase, lectora.sub),
    supabase
      .from("lecturas")
      .select(LIBRO)
      .eq("estado", "leyendo")
      .order("estado_desde", { ascending: false })
      .limit(10),
    supabase
      .from("lecturas")
      .select(LIBRO)
      .eq("estado", "terminado")
      .order("estado_desde", { ascending: false })
      .limit(6),
    supabase
      .from("lecturas_web")
      .select("id, url, titulo, comentario, creado_en, lectora_id, perfiles(nombre, avatar, foto_url)")
      .order("creado_en", { ascending: false })
      .limit(20),
    supabase
      .from("sesiones_lectura")
      .select("id", { count: "exact", head: true })
      .is("terminada_en", null)
      .gte("empezada_en", haceDoceHoras()),
    supabase
      .from("clubes")
      .select("id, nombre, emoji, libro_titulo")
      .order("creado_en", { ascending: false })
      .limit(3),
  ]);

  const faltaSql = Boolean(errorLibros || errorWeb);

  return (
    <main className="pagina">
      <Navegacion />

      <header className="cabecera-periodico">
        <p className="periodico-antetitulo">
          <FechaDeHoy /> · Noticias de nuestra comunidad lectora
        </p>
        <h1 className="periodico-nombre">El Diario de Booky Looky</h1>
        <p className="periodico-lema">
          {perfil ? `Buenos días, ${perfil.nombre}. ` : ""}Esto es lo que pasa entre libros. ☕
        </p>
      </header>

      {faltaSql && (
        <p className="aviso" role="alert">
          Falta preparar el periódico en Supabase (mira el README). 🛠️
        </p>
      )}

      {!perfil && (
        <p className="aviso">
          Aún no tienes perfil. <Link href="/perfil">Créalo aquí</Link> para salir en el periódico. 🌷
        </p>
      )}

      <Link href="/sala" className="periodico-ultima-hora">
        <span className="etiqueta-ultima-hora">Última hora</span>
        {enLaSala > 0
          ? `☕ ${enLaSala} ${enLaSala === 1 ? "lectora está" : "lectoras están"} leyendo ahora mismo en la sala. ¡Únete!`
          : "☕ La sala de lectura está tranquila… ¿te sientas a leer la primera?"}
      </Link>

      <div className="periodico-columnas">
        <section className="periodico-seccion" aria-labelledby="titulo-empezaron">
          <h2 id="titulo-empezaron" className="periodico-titular">
            📖 Empezaron a leer
          </h2>
          {(empezaron ?? []).length === 0 ? (
            <p className="estanteria-vacia">Nadie ha empezado un libro todavía.</p>
          ) : (
            <ul className="noticias">
              {empezaron.map((l) => (
                <Noticia key={l.id} libro={l} verbo="empezó a leer" yo={lectora.sub} />
              ))}
            </ul>
          )}
        </section>

        <aside className="periodico-lateral">
          <section className="periodico-seccion" aria-labelledby="titulo-terminaron">
            <h2 id="titulo-terminaron" className="periodico-titular">
              ✅ Terminaron
            </h2>
            {(terminaron ?? []).length === 0 ? (
              <p className="opcional">Aún nadie ha terminado un libro. 🌱</p>
            ) : (
              <ul className="noticias noticias-cortas">
                {terminaron.map((l) => (
                  <Noticia key={l.id} libro={l} verbo="terminó" yo={lectora.sub} />
                ))}
              </ul>
            )}
          </section>

          {(clubesNuevos ?? []).length > 0 && (
            <section className="periodico-seccion" aria-labelledby="titulo-clubes">
              <h2 id="titulo-clubes" className="periodico-titular">
                🍓 Clubes nuevos
              </h2>
              <ul className="noticias noticias-cortas">
                {clubesNuevos.map((c) => (
                  <li key={c.id}>
                    <Link href={`/clubes/${c.id}`} className="noticia-club">
                      <span aria-hidden="true">{c.emoji}</span>
                      <span>
                        <strong>{c.nombre}</strong>
                        <span className="dato-lectora">Leyendo {c.libro_titulo}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      <section className="periodico-seccion" id="internet" aria-labelledby="titulo-internet">
        <h2 id="titulo-internet" className="periodico-titular">
          🔗 Lecturas de internet
        </h2>
        <p className="opcional">
          Artículos, reportajes de Substack, blogs… que a alguna lectora le interesaron.
        </p>

        {compartida && (
          <p className="aviso aviso-feliz" role="status">
            ¡Gracias por compartir! Tu lectura ya está en el periódico. 📰
          </p>
        )}

        {(lecturasWeb ?? []).length === 0 ? (
          <p className="estanteria-vacia">Todavía no hay lecturas de internet. ¡Comparte la primera!</p>
        ) : (
          <ul className="lecturas-web">
            {lecturasWeb.map((w) => {
              const sitio = sitioDe(w.url);
              return (
                <li key={w.id} className="lectura-web">
                  <p className="etiqueta-sitio">
                    {sitio.emoji} {sitio.nombre}
                  </p>
                  <a
                    href={w.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow ugc"
                    className="lectura-web-titulo"
                  >
                    {w.titulo} ↗
                  </a>
                  {w.comentario && <p className="lectura-web-comentario">«{w.comentario}»</p>}
                  <p className="lectura-web-quien">
                    <Link href={`/lectora/${w.lectora_id}`} className="quien">
                      <Avatar perfil={w.perfiles} tamano="chico" />
                      {w.lectora_id === lectora.sub ? "Tú" : w.perfiles?.nombre}
                    </Link>
                    <span className="dato-lectora"> · {haceCuanto(w.creado_en)}</span>
                    {w.lectora_id === lectora.sub && (
                      <form action={borrarLecturaWeb} className="en-linea">
                        <input type="hidden" name="id" value={w.id} />
                        <button type="submit" className="boton-enlace">
                          Borrar
                        </button>
                      </form>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
        )}

        {perfil && (
          <form action={compartirLecturaWeb} className="tarjeta tarjeta-ancha" id="compartir">
            <h3 className="estanteria-titulo">Compartir una lectura</h3>
            {error && MENSAJES_ERROR[error] && (
              <p className="aviso" role="alert">
                {MENSAJES_ERROR[error]}
              </p>
            )}
            <div className="campo-con-etiqueta">
              <label htmlFor="url" className="etiqueta">
                Enlace
              </label>
              <input
                id="url"
                name="url"
                type="url"
                required
                maxLength={500}
                placeholder="https://alguien.substack.com/p/…"
                className="campo"
              />
            </div>
            <div className="campo-con-etiqueta">
              <label htmlFor="titulo" className="etiqueta">
                Título
              </label>
              <input
                id="titulo"
                name="titulo"
                required
                maxLength={200}
                placeholder="Por qué releer a Jane Austen en otoño"
                className="campo"
              />
            </div>
            <div className="campo-con-etiqueta">
              <label htmlFor="comentario" className="etiqueta">
                ¿Por qué te interesó? <span className="opcional">(opcional)</span>
              </label>
              <textarea
                id="comentario"
                name="comentario"
                maxLength={500}
                rows={3}
                placeholder="Me encantó cómo habla de las cartas entre las hermanas 💌"
                className="campo"
              />
            </div>
            <button type="submit" className="boton-rosa" disabled={faltaSql}>
              Publicar en el periódico
            </button>
          </form>
        )}
      </section>
    </main>
  );
}

// Una noticia corta: "Luna empezó a leer «Emma» · hace 2 h"
function Noticia({ libro, verbo, yo }) {
  const esMia = libro.lectora_id === yo;
  return (
    <li className="noticia">
      <Link href={`/lectora/${libro.lectora_id}/libro/${libro.id}`} className="noticia-enlace">
        <Portada
          titulo={libro.titulo}
          autora={libro.autora}
          portadaUrl={libro.portada_url}
          className="portada-mini"
        />
        <span className="noticia-texto">
          <span className="noticia-quien">
            <Avatar perfil={libro.perfiles} tamano="chico" />
            <strong>{esMia ? "Tú" : libro.perfiles?.nombre}</strong> {verbo}
          </span>
          <span className="noticia-libro">{libro.titulo}</span>
          {libro.autora && <span className="dato-lectora">{libro.autora}</span>}
          <span className="opcional">{haceCuanto(libro.estado_desde)}</span>
        </span>
      </Link>
    </li>
  );
}
