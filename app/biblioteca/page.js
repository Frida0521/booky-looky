// "Mi biblioteca": tu perfil, tus libros y el formulario para añadir más.
import Link from "next/link";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { leerPerfil } from "@/lib/perfil";
import { ESTADOS, leerLecturas } from "@/lib/lecturas";
import Navegacion from "@/components/Navegacion";
import Estanteria from "@/components/Estanteria";
import BuscadorLibro from "@/components/BuscadorLibro";
import { agregarLectura } from "./acciones";
import Avatar from "@/components/Avatar";

const MENSAJES_ERROR = {
  datos: "Revisa el libro: el título es obligatorio (máximo 150 letras).",
  guardar: "No pudimos guardar el libro. Inténtalo de nuevo en un ratito. 🌷",
};

// Acción del botón "Levantarme" (cerrar sesión)
async function cerrarSesion() {
  "use server";
  const supabase = await crearClienteServidor();
  await supabase.auth.signOut();
  redirect("/");
}

export default async function Biblioteca({ searchParams }) {
  const { error } = await searchParams;

  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const lectora = data?.claims;
  if (!lectora) redirect("/entrar");

  const { perfil } = await leerPerfil(supabase, lectora.sub);

  // Sin perfil todavía: la invitamos a crearlo (hace falta para añadir libros)
  if (!perfil) {
    return (
      <main className="inicio">
        <Navegacion />
        <div className="tarjeta">
          <h1 className="titulo-tarjeta">¡Hola, lectora! ☕</h1>
          <p>
            Ya estás sentada en tu rincón con el correo{" "}
            <strong>{lectora.email}</strong>.
          </p>
          <p>Antes de llenar tu estantería, ¿nos cuentas un poquito de ti?</p>
          <Link href="/perfil" className="boton-rosa">
            Crear mi perfil
          </Link>
          <form action={cerrarSesion}>
            <button type="submit" className="boton-enlace">
              Levantarme (cerrar sesión)
            </button>
          </form>
        </div>
      </main>
    );
  }

  const { lecturas, faltaTabla } = await leerLecturas(supabase, lectora.sub);

  return (
    <main className="pagina">
      <Navegacion />

      <header className="cabecera-perfil">
        <p className="cabecera-avatar">
          <Avatar perfil={perfil} tamano="grande" />
        </p>
        <div>
          <h1 className="titulo-tarjeta">¡Hola, {perfil.nombre}! ☕</h1>
          {perfil.libro_favorito && (
            <p>
              Libro favorito: <strong>{perfil.libro_favorito}</strong> 📖
            </p>
          )}
          <p className="enlaces-perfil">
            <Link href={`/lectora/${lectora.sub}`}>Ver mi perfil público</Link>
            {" · "}
            <Link href="/perfil">Editar mi perfil</Link>
            {" · "}
            <Link href="/perfil/contrasena">Mi contraseña</Link>
          </p>
        </div>
      </header>

      <form className="tarjeta tarjeta-ancha" action={agregarLectura}>
        <h2 className="estanteria-titulo">Añadir un libro</h2>
        <p className="opcional">
          Escribe el título y elige tu libro de la lista para ponerle su portada. 📕
        </p>

        {faltaTabla && (
          <p className="aviso" role="alert">
            Falta crear la tabla de lecturas en Supabase (mira el README).
          </p>
        )}
        {error && MENSAJES_ERROR[error] && (
          <p className="aviso" role="alert">
            {MENSAJES_ERROR[error]}
          </p>
        )}

        <div className="fila-formulario">
          <BuscadorLibro />
          <div className="campo-con-etiqueta">
            <label htmlFor="estado" className="etiqueta">
              Estado
            </label>
            <select id="estado" name="estado" className="campo" defaultValue="leyendo">
              {ESTADOS.map((e) => (
                <option key={e.valor} value={e.valor}>
                  {e.corto}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button type="submit" className="boton-rosa" disabled={faltaTabla}>
          Añadir a mi estantería
        </button>
      </form>

      <Estanteria lecturas={lecturas} lectoraId={lectora.sub} editable />

      <form action={cerrarSesion} className="pie-pagina">
        <button type="submit" className="boton-enlace">
          Levantarme (cerrar sesión)
        </button>
      </form>
    </main>
  );
}
