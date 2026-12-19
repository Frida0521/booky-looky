// "Sala de lectura": quién está leyendo ahora mismo, con un cronómetro para cada una.
// El cronómetro sigue contando aunque cierres la pestaña, hasta que pulses "Terminar".
import Link from "next/link";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { leerPerfil } from "@/lib/perfil";
import { leerLecturas } from "@/lib/lecturas";
import Navegacion from "@/components/Navegacion";
import SalaEnVivo from "@/components/SalaEnVivo";
import MusicaParaLeer from "@/components/MusicaParaLeer";
import RegistroLectura from "@/components/RegistroLectura";
import { duracionBonita } from "@/lib/tiempo";
import Chat from "@/components/Chat";
import { borrarMensajeSala, enviarMensajeSala } from "./acciones";

// Una sesión olvidada abierta más de 12 horas ya no se muestra en la sala
const HORAS_MAXIMAS = 12;
function limiteSesiones() {
  return new Date(Date.now() - HORAS_MAXIMAS * 60 * 60 * 1000).toISOString();
}

const MENSAJES_ERROR = {
  libro: "Elige uno de tus libros de 📖 Leyendo ahora.",
  guardar: "No pudimos guardar tu sesión. Inténtalo de nuevo en un ratito. 🌷",
  chat: "No pudimos enviar tu mensaje. Inténtalo de nuevo en un ratito. 💬",
};

// El registro enseña lo leído en los últimos 30 días
const DIAS_REGISTRO = 30;
function inicioRegistro() {
  return new Date(Date.now() - DIAS_REGISTRO * 24 * 60 * 60 * 1000).toISOString();
}

export default async function Sala({ searchParams }) {
  const { error, leido, registro } = await searchParams;
  const soloMias = registro === "mias";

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

  let consultaRegistro = supabase
    .from("sesiones_lectura")
    .select("id, lectora_id, lectura_id, titulo, empezada_en, terminada_en, perfiles(nombre, avatar, foto_url)")
    .not("terminada_en", "is", null)
    .gte("empezada_en", inicioRegistro())
    .order("empezada_en", { ascending: false })
    .limit(300);
  if (soloMias) consultaRegistro = consultaRegistro.eq("lectora_id", lectora.sub);

  const [
    { lecturas },
    { data: sesiones, error: errorSesiones },
    { data: terminadas },
    { data: mensajesRecientes, error: errorChat },
  ] = await Promise.all([
    leerLecturas(supabase, lectora.sub),
    supabase
      .from("sesiones_lectura")
      .select("id, lectora_id, lectura_id, titulo, portada_url, empezada_en, perfiles(nombre, avatar, foto_url)")
      .is("terminada_en", null)
      .gte("empezada_en", limiteSesiones())
      .order("empezada_en", { ascending: true }),
    consultaRegistro,
    supabase
      .from("mensajes_sala")
      .select("id, texto, creado_en, autora:perfiles(id, nombre, avatar, foto_url)")
      .order("creado_en", { ascending: false })
      .limit(60),
  ]);
  // Los más nuevos abajo, como en cualquier chat
  const mensajes = (mensajesRecientes ?? []).toReversed();

  // Quitamos las sesiones de menos de 1 minuto (seguramente fue sin querer)
  const registroLectura = (terminadas ?? []).filter(
    (s) => new Date(s.terminada_en) - new Date(s.empezada_en) >= 60000
  );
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

      <section className="tarjeta tarjeta-ancha" id="registro" aria-labelledby="titulo-registro">
        <div className="registro-cabecera">
          <h2 id="titulo-registro" className="estanteria-titulo">
            📜 Registro de lectura
          </h2>
          <nav className="pestanas registro-pestanas" aria-label="Filtrar el registro">
            <Link
              href="/sala#registro"
              className="pestana"
              aria-current={soloMias ? undefined : "page"}
            >
              Todas
            </Link>
            <Link
              href="/sala?registro=mias#registro"
              className="pestana"
              aria-current={soloMias ? "page" : undefined}
            >
              Solo yo
            </Link>
          </nav>
        </div>
        <p className="opcional">Lo leído en la sala en los últimos {DIAS_REGISTRO} días.</p>
        <RegistroLectura sesiones={registroLectura} />
      </section>

      <section className="tarjeta tarjeta-ancha" id="chat" aria-labelledby="titulo-chat">
        <h2 id="titulo-chat" className="estanteria-titulo">
          💬 Chat de la sala
        </h2>
        <p className="opcional">
          Para comentar con quien está leyendo a la vez. Lo ven todas las lectoras.
        </p>
        {errorChat ? (
          <p className="aviso" role="alert">
            Falta preparar el chat de la sala en Supabase (mira el README). 🛠️
          </p>
        ) : (
          <Chat
            mensajes={mensajes}
            yoId={lectora.sub}
            tabla="mensajes_sala"
            enviar={enviarMensajeSala}
            borrar={borrarMensajeSala}
            placeholder="¿Qué tal va tu lectura? 📖"
            vacio="El chat está tranquilo… ¡saluda a quien esté leyendo! 👋"
          />
        )}
      </section>

      <MusicaParaLeer />
    </main>
  );
}
