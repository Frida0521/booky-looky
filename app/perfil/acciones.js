"use server";
// Acción que se ejecuta en el servidor cuando la lectora pulsa "Guardar mi perfil".
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { AVATARES } from "@/lib/perfil";

export async function guardarPerfil(formulario) {
  // 1. Leemos lo que escribió la lectora (y quitamos espacios sobrantes)
  const nombre = String(formulario.get("nombre") ?? "").trim();
  const avatar = String(formulario.get("avatar") ?? "");
  const libroFavorito = String(formulario.get("libro_favorito") ?? "").trim();

  // 2. Comprobamos que todo tenga sentido
  const datosValidos =
    nombre.length >= 1 &&
    nombre.length <= 40 &&
    AVATARES.includes(avatar) &&
    libroFavorito.length <= 120;
  if (!datosValidos) redirect("/perfil?error=datos");

  // 3. ¿Quién es? (solo puede guardar quien ha iniciado sesión)
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const lectora = data?.claims;
  if (!lectora) redirect("/entrar");

  // 4. Guardamos: si ya tenía perfil se actualiza, si no, se crea ("upsert")
  const { error } = await supabase.from("perfiles").upsert({
    id: lectora.sub,
    nombre,
    avatar,
    libro_favorito: libroFavorito || null,
    actualizado_en: new Date().toISOString(),
  });
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect("/perfil?error=guardar");
  }

  redirect("/biblioteca");
}
