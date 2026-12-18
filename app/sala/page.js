// "Sala de lectura": quién está leyendo ahora mismo, con un cronómetro para cada una.
// El cronómetro sigue contando aunque cierres la pestaña, hasta que pulses "Terminar".
import Link from "next/link";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { leerPerfil } from "@/lib/perfil";
import { leerLecturas } from "@/lib/lecturas";
import Navegacion from "@/components/Navegacion";
import SalaEnVivo from "@/components/SalaEnVivo";

// Una sesión olvidada abierta más de 12 horas ya no se muestra en la sala
const HORAS_MAXIMAS = 12;
function limiteSesiones() {
  return new Date(Date.now() - HORAS_MAXIMAS * 60 * 60 * 1000).toISOString();
}

const MENSAJES_ERROR = {
  libro: "Elige uno de tus libros de 📖 Leyendo ahora.",
  guardar: "No pudimos guardar tu sesión. Inténtalo de nuevo en un ratito. 🌷",
};

// "1 h 5 min", "25 min"
function duracionBonita(minutos) {
  if (minutos < 60) return `${minutos} min`;
  const resto = minutos % 60;
  return `${Math.floor(minutos / 60)} h${resto ? ` ${resto} min` : ""}`;
}

export default async function Sala({ searchParams }) {
  const { error, leido } = await searchParams;

  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const lectora = data?.claims;
  if (!lectora) redirect("/entrar");

  const { perfil } = await leerPerfil(supabase, lectora.sub);

  if (!perfil) {
    return (
      <main className="inicio">
        <Navegacion />
        <div className="tarjeta">
          <h1 className="titulo-tarjeta">Sala de lectura 🕯️</h1>
          <p>Para sentarte en la sala primero necesitas tu perfil.</p>
          <Link href="/perfil" className="boton-rosa">
            Crear mi perfil
          </Link>
        </div>
      </main>
    );
  }

  const [{ lecturas }, { data: sesiones, error: errorSesiones }] = await Promise.all([
    leerLecturas(supabase, lectora.sub),
    supabase
      .from("sesiones_lectura")
      .select("id, lectora_id, lectura_id, titulo, portada_url, empezada_en, perfiles(nombre, avatar, foto_url)")
      .is("terminada_en", null)
      .gte("empezada_en", limiteSesiones())
      .order("empezada_en", { ascending: true }),
  ]);
  const faltaTabla = Boolean(errorSesiones);

  const leyendo = lecturas
    .filter((l) => l.estado === "leyendo")
    .map(({ id, titulo, autora }) => ({ id, titulo, autora }));

  const minutosLeidos = Number.parseInt(leido ?? "", 10);

  return (
    <main className="pagina">
      <Navegacion />
      <h1 className="titulo-tarjeta">Sala de lectura 🕯️</h1>
      <p>
        Siéntate a leer y mira quién más está leyendo ahora mismo. Nadie te
        habla: solo se hacen compañía. ☕
      </p>

      {faltaTabla && (
        <p className="aviso" role="alert">
          Falta preparar las sesiones de lectura en Supabase (mira el README). 🛠️
        </p>
      )}
      {error && MENSAJES_ERROR[error] && (
        <p className="aviso" role="alert">
          {MENSAJES_ERROR[error]}
        </p>
      )}
      {Number.isFinite(minutosLeidos) && minutosLeidos >= 0 && (
        <p className="aviso aviso-feliz" role="status">
          {minutosLeidos < 1
            ? "¡Gracias por pasar por la sala! 🌷"
            : `¡Leíste ${duracionBonita(minutosLeidos)}! Qué bonito. 🎉📖`}
        </p>
      )}

      <SalaEnVivo
        yo={{ id: lectora.sub }}
        libros={leyendo}
        sesiones={sesiones ?? []}
        desactivada={faltaTabla}
      />
    </main>
  );
}
