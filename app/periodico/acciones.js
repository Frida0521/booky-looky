"use server";
// Acciones del periódico: compartir y borrar lecturas de internet.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { esIdValido } from "@/lib/perfil";
import { esEnlaceValido } from "@/lib/periodico";

async function lectoraConSesion() {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const lectora = data?.claims;
  if (!lectora) redirect("/entrar");
  return { supabase, lectoraId: lectora.sub };
}

export async function compartirLecturaWeb(formulario) {
  const url = String(formulario.get("url") ?? "").trim();
  const titulo = String(formulario.get("titulo") ?? "").trim();
  const comentario = String(formulario.get("comentario") ?? "").trim();

  const datosValidos =
    esEnlaceValido(url) &&
    titulo.length >= 1 &&
    titulo.length <= 200 &&
    comentario.length <= 500;
  if (!datosValidos) redirect("/periodico?error=datos#compartir");

  const { supabase, lectoraId } = await lectoraConSesion();
  const { error } = await supabase.from("lecturas_web").insert({
    lectora_id: lectoraId,
    url,
    titulo,
    comentario: comentario || null,
  });
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect("/periodico?error=guardar#compartir");
  }

  revalidatePath("/periodico");
  redirect("/periodico?compartida=1#internet");
}

export async function borrarLecturaWeb(formulario) {
  const id = String(formulario.get("id") ?? "");
  if (!esIdValido(id)) redirect("/periodico");

  const { supabase, lectoraId } = await lectoraConSesion();
  await supabase.from("lecturas_web").delete().eq("id", id).eq("lectora_id", lectoraId);

  revalidatePath("/periodico");
}
