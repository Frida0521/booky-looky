// El rincón de cada lectora. Solo se ve con la sesión iniciada.
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";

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

  return (
    <main className="inicio">
      <p className="logo">
        <span aria-hidden="true">📚</span> Booky Looky
      </p>

      <div className="tarjeta">
        <h1 className="titulo-tarjeta">¡Hola, lectora! ☕</h1>
        <p>
          Ya estás sentada en tu rincón con el correo{" "}
          <strong>{lectora.email}</strong>.
        </p>
        <p>Muy pronto aquí verás tus libros y a tus compañeras de lectura.</p>

        <form action={cerrarSesion}>
          <button type="submit" className="boton-secundario">
            Levantarme (cerrar sesión)
          </button>
        </form>
      </div>
    </main>
  );
}
