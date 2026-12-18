// La página de una lectura: el visión board de una lectora para un libro.
// Todas las lectoras con sesión lo pueden ver; solo la dueña lo puede decorar.
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { esIdValido, leerPerfil } from "@/lib/perfil";
import { nombreEstado } from "@/lib/lecturas";
import Portada from "@/components/Portada";
import { FONDOS, TIPOS_PIN, reproductorDe, tipoPin } from "@/lib/tablero";
import Navegacion from "@/components/Navegacion";
import Notas from "@/components/Notas";
import { agregarPin, guardarTablero, quitarPin } from "./acciones";

const MENSAJES_ERROR = {
  datos: "Revisa el formulario: la reseña puede tener como máximo 2000 letras.",
  playlist: "La playlist tiene que ser un enlace de Spotify o de YouTube. 🎧",
  pin: "Tu pin necesita un texto (máximo 500 letras).",
  bloque: "Tu bloque necesita un texto (máximo 2000 letras). Solo el separador va vacío.",
  guardar: "No pudimos guardar los cambios. Inténtalo de nuevo en un ratito. 🌷",
};

export default async function PaginaLectura({ params, searchParams }) {
  const { id, lecturaId } = await params;
  const { error } = await searchParams;
  if (!esIdValido(id) || !esIdValido(lecturaId)) notFound();

  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/entrar");

  const { data: lectura, error: errorLectura } = await supabase
    .from("lecturas")
    .select("titulo, autora, estado, fondo, playlist_url, resena, portada_url")
    .eq("id", lecturaId)
    .eq("lectora_id", id)
    .maybeSingle();
  // Si las columnas nuevas aún no existen, avisamos en vez de romper la página
  const faltaTabla = Boolean(errorLectura);
  if (!lectura && !faltaTabla) notFound();

  const { data: pines } = await supabase
    .from("pines")
    .select("id, tipo, pagina, texto")
    .eq("lectura_id", lecturaId)
    .order("creado_en", { ascending: true });

  const { data: bloques } = await supabase
    .from("bloques")
    .select("id, tipo, contenido")
    .eq("lectura_id", lecturaId)
    .order("orden", { ascending: true })
    .order("creado_en", { ascending: true });

  const { perfil } = await leerPerfil(supabase, id);
  const esMia = data.claims.sub === id;

  if (faltaTabla) {
    return (
      <main className="pagina">
        <Navegacion />
        <p className="aviso" role="alert">
          Falta preparar el visión board en Supabase (mira el README). 🛠️
        </p>
      </main>
    );
  }

  const fondo = lectura.fondo ?? "bosque";
  const reproductor = lectura.playlist_url ? reproductorDe(lectura.playlist_url) : null;

  return (
    <main className="pagina">
      <Navegacion />

      <p>
        <Link href={`/lectora/${id}`}>
          ← {perfil?.avatar} Estantería de {perfil?.nombre ?? "la lectora"}
        </Link>
      </p>

      {error && MENSAJES_ERROR[error] && (
        <p className="aviso" role="alert">
          {MENSAJES_ERROR[error]}
        </p>
      )}

      {/* El tablero: todo lo que está dentro lleva el fondo temático */}
      <div className={`tablero fondo-${fondo}`}>
        <article className="tarjeta tarjeta-ancha lectura">
          <Portada
            titulo={lectura.titulo}
            portadaUrl={lectura.portada_url}
            className="libro-portada-grande"
          />
          <div className="lectura-datos">
            <h1 className="titulo-tarjeta">{lectura.titulo}</h1>
            {lectura.autora && <p>de {lectura.autora}</p>}
            <p className="etiqueta-estado">{nombreEstado(lectura.estado)}</p>
            {lectura.resena ? (
              <blockquote className="resena">{lectura.resena}</blockquote>
            ) : (
              esMia && (
                <p className="opcional">
                  Todavía no escribiste tu reseña. Ábrela en «Decorar mi tablero». ✍️
                </p>
              )
            )}
          </div>
        </article>

        {reproductor && (
          <section className="tarjeta tarjeta-ancha">
            <h2 className="estanteria-titulo">🎧 La banda sonora de esta lectura</h2>
            <iframe
              className={`reproductor reproductor-${reproductor.tipo}`}
              src={reproductor.src}
              title={`Playlist de ${lectura.titulo}`}
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </section>
        )}

        <Notas bloques={bloques ?? []} lecturaId={lecturaId} esMia={esMia} />

        <section aria-labelledby="titulo-pines">
          <h2 id="titulo-pines" className="titulo-tablero">
            📌 Pines de visión lectora
          </h2>

          {(pines ?? []).length === 0 ? (
            <p className="tarjeta tarjeta-ancha">
              {esMia
                ? "Todavía no hay pines. ¡Pega tu primera idea, frase o emoción! 💡"
                : "Todavía no hay pines en este tablero. 🌷"}
            </p>
          ) : (
            <ul className="pines">
              {pines.map((pin) => {
                const tipo = tipoPin(pin.tipo);
                return (
                  <li key={pin.id} className={`pin pin-${pin.tipo}`}>
                    <p className="pin-tipo">
                      <span aria-hidden="true">{tipo.emoji}</span> {tipo.nombre}
                      {pin.pagina && <span className="pin-pagina"> · pág. {pin.pagina}</span>}
                    </p>
                    <p className="pin-texto">{pin.texto}</p>
                    {esMia && (
                      <form action={quitarPin}>
                        <input type="hidden" name="id" value={pin.id} />
                        <input type="hidden" name="lectura_id" value={lecturaId} />
                        <button type="submit" className="boton-enlace pin-quitar">
                          Quitar pin
                        </button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {esMia && (
          <form className="tarjeta tarjeta-ancha" action={agregarPin}>
            <h2 className="estanteria-titulo">Pegar un pin nuevo 📌</h2>
            <input type="hidden" name="lectura_id" value={lecturaId} />

            <fieldset className="grupo-avatares">
              <legend className="etiqueta">¿Qué tipo de pin?</legend>
              <div className="chips">
                {TIPOS_PIN.map((t, i) => (
                  <label key={t.valor} className="chip">
                    <input type="radio" name="tipo" value={t.valor} defaultChecked={i === 0} />
                    <span>
                      {t.emoji} {t.nombre}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="fila-formulario fila-pin">
              <div className="campo-con-etiqueta">
                <label htmlFor="texto" className="etiqueta">
                  Tu pin
                </label>
                <textarea
                  id="texto"
                  name="texto"
                  required
                  maxLength={500}
                  rows={3}
                  placeholder="Escribe una idea, una frase o lo que sentiste…"
                  className="campo campo-texto"
                />
              </div>
              <div className="campo-con-etiqueta">
                <label htmlFor="pagina" className="etiqueta">
                  Página o capítulo <span className="opcional">(opcional)</span>
                </label>
                <input id="pagina" name="pagina" maxLength={20} placeholder="p. 42" className="campo" />
              </div>
            </div>

            <button type="submit" className="boton-rosa">
              Pegar pin
            </button>
          </form>
        )}

        {esMia && (
          <details className="tarjeta tarjeta-ancha decorar">
            <summary className="estanteria-titulo">✏️ Decorar mi tablero</summary>
            <form action={guardarTablero} className="decorar-formulario">
              <input type="hidden" name="lectura_id" value={lecturaId} />

              <fieldset className="grupo-avatares">
                <legend className="etiqueta">Fondo temático</legend>
                <div className="chips">
                  {FONDOS.map((f) => (
                    <label key={f.valor} className={`chip chip-fondo fondo-${f.valor}`}>
                      <input type="radio" name="fondo" value={f.valor} defaultChecked={f.valor === fondo} />
                      <span>
                        {f.emoji} {f.nombre}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label htmlFor="playlist_url" className="etiqueta">
                Enlace de tu playlist <span className="opcional">(Spotify o YouTube)</span>
              </label>
              <input
                id="playlist_url"
                name="playlist_url"
                type="url"
                maxLength={300}
                placeholder="https://open.spotify.com/playlist/…"
                className="campo"
                defaultValue={lectura.playlist_url ?? ""}
              />

              <label htmlFor="resena" className="etiqueta">
                Mi reseña <span className="opcional">(opcional)</span>
              </label>
              <textarea
                id="resena"
                name="resena"
                maxLength={2000}
                rows={5}
                placeholder="¿Qué te pareció este libro?"
                className="campo campo-texto"
                defaultValue={lectura.resena ?? ""}
              />

              <button type="submit" className="boton-rosa">
                Guardar mi tablero
              </button>
            </form>
          </details>
        )}
      </div>
    </main>
  );
}
