"use server";
// Acción que se ejecuta en el servidor cuando la lectora pulsa "Guardar mi perfil".
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { AVATARES } from "@/lib/perfil";
import { supabaseUrl } from "@/lib/supabase/config";

export async function guardarPerfil(formulario) {
  // 1. Leemos lo que escribió la lectora (y quitamos espacios sobrantes)
  const nombre = String(formulario.get("nombre") ?? "").trim();
  const avatar = String(formulario.get("avatar") ?? "");
  const libroFavorito = String(formulario.get("libro_favorito") ?? "").trim();
  const fotoUrl = String(formulario.get("foto_url") ?? "").trim();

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

  // La imagen (si hay) tiene que estar en SU carpeta de avatares de nuestro Supabase
  const carpeta = `${supabaseUrl}/storage/v1/object/public/avatares/${lectora.sub}/`;
  if (fotoUrl && (!fotoUrl.startsWith(carpeta) || fotoUrl.length > 300)) {
    redirect("/perfil?error=foto");
  }

  // 4. Guardamos: si ya tenía perfil se actualiza, si no, se crea ("upsert")
  const { error } = await supabase.from("perfiles").upsert({
    id: lectora.sub,
    nombre,
    avatar,
    foto_url: fotoUrl || null,
    libro_favorito: libroFavorito || null,
    actualizado_en: new Date().toISOString(),
  });
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect("/perfil?error=guardar");
  }

  redirect("/biblioteca");
}
