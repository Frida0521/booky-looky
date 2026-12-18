"use server";
// Acciones de "Mis libros": añadir, cambiar de estado y quitar libros.
// Todas se ejecutan en el servidor y Supabase comprueba que el libro sea tuyo.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { VALORES_ESTADO } from "@/lib/lecturas";
import { esPortadaValida } from "@/lib/portadas";

// Devuelve la conexión a Supabase y el id de la lectora (o la manda a /entrar)
async function lectoraConSesion() {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const lectora = data?.claims;
  if (!lectora) redirect("/entrar");
  return { supabase, lectoraId: lectora.sub };
}

export async function agregarLectura(formulario) {
  const titulo = String(formulario.get("titulo") ?? "").trim();
  const autora = String(formulario.get("autora") ?? "").trim();
  const estado = String(formulario.get("estado") ?? "leyendo");
  const portada = String(formulario.get("portada_url") ?? "");

  const datosValidos =
    titulo.length >= 1 &&
    titulo.length <= 150 &&
    autora.length <= 100 &&
    VALORES_ESTADO.includes(estado) &&
    (portada === "" || esPortadaValida(portada));
  if (!datosValidos) redirect("/biblioteca?error=datos");

  const { supabase, lectoraId } = await lectoraConSesion();
  const { error } = await supabase.from("lecturas").insert({
    lectora_id: lectoraId,
    titulo,
    autora: autora || null,
    estado,
    portada_url: portada || null,
  });
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect("/biblioteca?error=guardar");
  }

  revalidatePath("/biblioteca");
}

export async function cambiarEstado(formulario) {
  const id = String(formulario.get("id") ?? "");
  const estado = String(formulario.get("estado") ?? "");
  if (!VALORES_ESTADO.includes(estado)) return;

  const { supabase, lectoraId } = await lectoraConSesion();
  await supabase
    .from("lecturas")
    .update({ estado, actualizado_en: new Date().toISOString() })
    .eq("id", id)
    .eq("lectora_id", lectoraId);

  revalidatePath("/biblioteca");
}

export async function quitarLectura(formulario) {
  const id = String(formulario.get("id") ?? "");

  const { supabase, lectoraId } = await lectoraConSesion();
  await supabase
    .from("lecturas")
    .delete()
    .eq("id", id)
    .eq("lectora_id", lectoraId);

  revalidatePath("/biblioteca");
}
