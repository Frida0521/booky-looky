"use server";
// Acciones de los mensajes privados: enviar, borrar, bloquear y desbloquear.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { esIdValido } from "@/lib/perfil";

async function lectoraConSesion() {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const lectora = data?.claims;
  if (!lectora) redirect("/entrar");
  return { supabase, yoId: lectora.sub };
}

// La otra lectora de la conversación (viene en un campo oculto del formulario)
function leerOtra(formulario, yoId) {
  const otraId = String(formulario.get("para_id") ?? "");
  if (!esIdValido(otraId) || otraId === yoId) redirect("/mensajes");
  return otraId;
}

export async function enviarMensajePrivado(formulario) {
  const { supabase, yoId } = await lectoraConSesion();
  const otraId = leerOtra(formulario, yoId);
  const texto = String(formulario.get("texto") ?? "").trim();
  if (texto.length < 1 || texto.length > 1000) return;

  const { error } = await supabase
    .from("mensajes_privados")
    .insert({ de_id: yoId, para_id: otraId, texto });
  if (error) {
    console.error("Supabase:", error.code, error.message);
    // 42501 = la regla de seguridad dijo que no (hay un bloqueo de por medio)
    redirect(`/mensajes/${otraId}?error=${error.code === "42501" ? "bloqueo" : "enviar"}`);
  }

  revalidatePath(`/mensajes/${otraId}`);
  revalidatePath("/mensajes");
}

export async function borrarMensajePrivado(formulario) {
  const { supabase, yoId } = await lectoraConSesion();
  const otraId = leerOtra(formulario, yoId);
  const id = String(formulario.get("id") ?? "");
  if (!esIdValido(id)) return;

  await supabase.from("mensajes_privados").delete().eq("id", id).eq("de_id", yoId);

  revalidatePath(`/mensajes/${otraId}`);
  revalidatePath("/mensajes");
}

export async function bloquear(formulario) {
  const { supabase, yoId } = await lectoraConSesion();
  const otraId = leerOtra(formulario, yoId);

  const { error } = await supabase
    .from("bloqueos")
    .upsert({ bloqueadora_id: yoId, bloqueada_id: otraId }, { ignoreDuplicates: true });
  if (error) console.error("Supabase:", error.code, error.message);

  revalidatePath(`/mensajes/${otraId}`);
}

export async function desbloquear(formulario) {
  const { supabase, yoId } = await lectoraConSesion();
  const otraId = leerOtra(formulario, yoId);

  await supabase
    .from("bloqueos")
    .delete()
    .eq("bloqueadora_id", yoId)
    .eq("bloqueada_id", otraId);

  revalidatePath(`/mensajes/${otraId}`);
}
