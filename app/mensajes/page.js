// "Mensajes": tus conversaciones privadas, la más reciente arriba.
import Link from "next/link";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { haceCuanto } from "@/lib/clubes";
import Navegacion from "@/components/Navegacion";
import Avatar from "@/components/Avatar";

export default async function Mensajes() {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const yo = data?.claims;
  if (!yo) redirect("/entrar");

  // Solo nos llegan los mensajes donde yo soy una de las dos (lo asegura Supabase)
  const { data: mensajes, error } = await supabase
    .from("mensajes_privados")
    .select(
      "id, de_id, para_id, texto, creado_en, leido_en, " +
        "de:perfiles!de_id(id, nombre, avatar, foto_url), " +
        "para:perfiles!para_id(id, nombre, avatar, foto_url)"
    )
    .order("creado_en", { ascending: false })
    .limit(500);

  // Agrupamos por la otra lectora: nos quedamos con el último mensaje de cada una
  const conversaciones = new Map();
  for (const m of mensajes ?? []) {
    const otra = m.de_id === yo.sub ? m.para : m.de;
    if (!otra) continue;
    if (!conversaciones.has(otra.id)) {
      conversaciones.set(otra.id, { otra, ultimo: m, sinLeer: 0 });
    }
    if (m.para_id === yo.sub && !m.leido_en) conversaciones.get(otra.id).sinLeer++;
  }

  return (
    <main className="pagina">
      <Navegacion />
      <h1 className="titulo-tarjeta">Mensajes 💌</h1>
      <p>
        Tus conversaciones privadas. Para escribirle a alguien nueva, búscala en{" "}
        <Link href="/comunidad">Comunidad</Link> y pulsa 💌.
      </p>

      {error ? (
        <p className="aviso" role="alert">
          Falta preparar los mensajes en Supabase (mira el README). 🛠️
        </p>
      ) : conversaciones.size === 0 ? (
        <p className="tarjeta tarjeta-ancha chat-vacio">
          Aún no tienes mensajes. ¡Saluda a una amiga desde Comunidad! 👋
        </p>
      ) : (
        <ul className="lista-conversaciones">
          {[...conversaciones.values()].map(({ otra, ultimo, sinLeer }) => (
            <li key={otra.id}>
              <Link
                href={`/mensajes/${otra.id}`}
                className={sinLeer ? "tarjeta-lectora conversacion-nueva" : "tarjeta-lectora"}
              >
                <Avatar perfil={otra} />
                <span className="conversacion-texto">
                  <strong>{otra.nombre}</strong>
                  <span className="dato-lectora">
                    {ultimo.de_id === yo.sub ? "Tú: " : ""}
                    {ultimo.texto}
                  </span>
                  <span className="opcional">{haceCuanto(ultimo.creado_en)}</span>
                </span>
                {sinLeer > 0 && (
                  <span className="globo-sin-leer" aria-label={`${sinLeer} sin leer`}>
                    {sinLeer}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
