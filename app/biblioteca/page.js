// El rincón de cada lectora. Solo se ve con la sesión iniciada.
import Link from "next/link";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { leerPerfil } from "@/lib/perfil";

// Acción del botón "Levantarme" (cerrar sesión)
async function cerrarSesion() {
  "use server";
  const supabase = await crearClienteServidor();
  await supabase.auth.signOut();
  redirect("/");
}

export default async function Biblioteca() {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const lectora = data?.claims;
  if (!lectora) redirect("/entrar");

  const { perfil } = await leerPerfil(supabase, lectora.sub);

  return (
    <main className="inicio">
      <p className="logo">
        <span aria-hidden="true">📚</span> Booky Looky
      </p>

      <div className="tarjeta">
        {perfil ? (
          <>
            <p className="avatar-grande" aria-hidden="true">
              {perfil.avatar}
            </p>
            <h1 className="titulo-tarjeta">¡Hola, {perfil.nombre}! ☕</h1>
            {perfil.libro_favorito && (
              <p>
                Tu libro favorito: <strong>{perfil.libro_favorito}</strong> 📖
              </p>
            )}
            <p>Muy pronto aquí verás tus libros y a tus compañeras de lectura.</p>
            <Link href="/perfil" className="boton-secundario">
              Editar mi perfil
            </Link>
          </>
        ) : (
          <>
            <h1 className="titulo-tarjeta">¡Hola, lectora! ☕</h1>
            <p>
              Ya estás sentada en tu rincón con el correo{" "}
              <strong>{lectora.email}</strong>.
            </p>
            <p>¿Nos cuentas un poquito de ti?</p>
            <Link href="/perfil" className="boton-rosa">
              Crear mi perfil
            </Link>
          </>
        )}

        <form action={cerrarSesion}>
          <button type="submit" className="boton-enlace">
            Levantarme (cerrar sesión)
          </button>
        </form>
      </div>
    </main>
  );
}
