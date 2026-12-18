// "Clubes de lectura": todos los clubes y el formulario para crear uno nuevo.
import Link from "next/link";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { leerPerfil } from "@/lib/perfil";
import { EMOJIS_CLUB, faltaLaTabla } from "@/lib/clubes";
import Navegacion from "@/components/Navegacion";
import { crearClub } from "./acciones";

const MENSAJES_ERROR = {
  datos:
    "Revisa el club: hace falta un nombre (máx. 60 letras) y un libro (máx. 150).",
  guardar: "No pudimos crear el club. Inténtalo de nuevo en un ratito. 🌷",
};

export default async function Clubes({ searchParams }) {
  const { error } = await searchParams;

  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const lectora = data?.claims;
  if (!lectora) redirect("/entrar");

  const { perfil } = await leerPerfil(supabase, lectora.sub);

  const { data: clubes, error: errorClubes } = await supabase
    .from("clubes")
    .select("id, nombre, emoji, libro_titulo, libro_autora, miembros_club(count)")
    .order("creado_en", { ascending: false });
  const faltaTabla = faltaLaTabla(errorClubes);

  // Los clubes en los que ya estoy
  const { data: misMembresias } = await supabase
    .from("miembros_club")
    .select("club_id")
    .eq("lectora_id", lectora.sub);
  const misClubes = new Set((misMembresias ?? []).map((m) => m.club_id));

  return (
    <main className="pagina">
      <Navegacion />
      <h1 className="titulo-tarjeta">Clubes de lectura 👭</h1>
      <p>Únete a un club para leer el mismo libro y comentarlo juntas.</p>

      {faltaTabla && (
        <p className="aviso" role="alert">
          Falta crear las tablas de los clubes en Supabase (mira el README). 🛠️
        </p>
      )}

      <ul className="lista-lectoras">
        {(clubes ?? []).map((c) => (
          <li key={c.id}>
            <Link href={`/clubes/${c.id}`} className="tarjeta-lectora">
              <span className="avatar-mediano" aria-hidden="true">
                {c.emoji}
              </span>
              <span>
                <strong>{c.nombre}</strong>
                <span className="dato-lectora">
                  📖 {c.libro_titulo}
                  {c.libro_autora ? ` — ${c.libro_autora}` : ""}
                </span>
                <span className="dato-lectora">
                  👭 {c.miembros_club?.[0]?.count ?? 0}{" "}
                  {c.miembros_club?.[0]?.count === 1 ? "lectora" : "lectoras"}
                  {misClubes.has(c.id) && " · ✨ estás dentro"}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {!faltaTabla && (clubes ?? []).length === 0 && (
        <p className="estanteria-vacia">Todavía no hay clubes… ¡crea el primero! 🌱</p>
      )}

      {perfil ? (
        <form className="tarjeta tarjeta-ancha" action={crearClub}>
          <h2 className="estanteria-titulo">Crear un club</h2>

          {error && MENSAJES_ERROR[error] && (
            <p className="aviso" role="alert">
              {MENSAJES_ERROR[error]}
            </p>
          )}

          <fieldset className="grupo-avatares">
            <legend className="etiqueta">Emoji del club</legend>
            <div className="avatares">
              {EMOJIS_CLUB.map((emoji, i) => (
                <label key={emoji} className="avatar-opcion">
                  <input
                    type="radio"
                    name="emoji"
                    value={emoji}
                    defaultChecked={i === 0}
                  />
                  <span aria-hidden="true">{emoji}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="campo-con-etiqueta">
            <label htmlFor="nombre" className="etiqueta">
              Nombre del club
            </label>
            <input
              id="nombre"
              name="nombre"
              required
              maxLength={60}
              placeholder="Las lectoras de medianoche"
              className="campo"
            />
          </div>

          <div className="fila-formulario fila-dos">
            <div className="campo-con-etiqueta">
              <label htmlFor="libro_titulo" className="etiqueta">
                ¿Qué libro van a leer?
              </label>
              <input
                id="libro_titulo"
                name="libro_titulo"
                required
                maxLength={150}
                placeholder="Mujercitas"
                className="campo"
              />
            </div>
            <div className="campo-con-etiqueta">
              <label htmlFor="libro_autora" className="etiqueta">
                Autor/a <span className="opcional">(opcional)</span>
              </label>
              <input
                id="libro_autora"
                name="libro_autora"
                maxLength={100}
                placeholder="Louisa May Alcott"
                className="campo"
              />
            </div>
          </div>

          <div className="campo-con-etiqueta">
            <label htmlFor="descripcion" className="etiqueta">
              Descripción <span className="opcional">(opcional)</span>
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              maxLength={300}
              rows={3}
              placeholder="Leemos un capítulo por semana y lo comentamos los domingos ☕"
              className="campo"
            />
          </div>

          <button type="submit" className="boton-rosa" disabled={faltaTabla}>
            Crear club
          </button>
        </form>
      ) : (
        <div className="tarjeta tarjeta-ancha">
          <p>Para crear o unirte a un club primero necesitas tu perfil.</p>
          <Link href="/perfil" className="boton-rosa">
            Crear mi perfil
          </Link>
        </div>
      )}
    </main>
  );
}
