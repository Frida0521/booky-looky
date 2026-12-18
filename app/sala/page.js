// "Sala de lectura": quién está leyendo ahora mismo, en vivo.
import Link from "next/link";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { leerPerfil } from "@/lib/perfil";
import { leerLecturas } from "@/lib/lecturas";
import Navegacion from "@/components/Navegacion";
import SalaEnVivo from "@/components/SalaEnVivo";

export default async function Sala() {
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

  const { lecturas } = await leerLecturas(supabase, lectora.sub);
  const leyendo = lecturas
    .filter((l) => l.estado === "leyendo")
    .map(({ id, titulo, autora }) => ({ id, titulo, autora }));

  return (
    <main className="pagina">
      <Navegacion />
      <h1 className="titulo-tarjeta">Sala de lectura 🕯️</h1>
      <p>
        Siéntate a leer y mira quién más está leyendo ahora mismo. Nadie te
        habla: solo se hacen compañía. ☕
      </p>
      <SalaEnVivo
        yo={{
          id: lectora.sub,
          nombre: perfil.nombre,
          avatar: perfil.avatar,
          foto_url: perfil.foto_url ?? null,
        }}
        libros={leyendo}
      />
    </main>
  );
}
