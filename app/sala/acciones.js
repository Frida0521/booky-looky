"use server";
// Acciones de la sala: sentarse a leer (empieza el cronómetro) y terminar.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { esIdValido } from "@/lib/perfil";

async function lectoraConSesion() {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const lectora = data?.claims;
  if (!lectora) redirect("/entrar");
  return { supabase, lectoraId: lectora.sub };
}

// Cierra cualquier sesión que hubiera quedado abierta
async function cerrarAbiertas(supabase, lectoraId) {
  return supabase
    .from("sesiones_lectura")
    .update({ terminada_en: new Date().toISOString() })
    .eq("lectora_id", lectoraId)
    .is("terminada_en", null)
    .select("empezada_en, terminada_en");
}

export async function empezarSesion(formulario) {
  const lecturaId = String(formulario.get("lectura_id") ?? "");
  if (!esIdValido(lecturaId)) redirect("/sala?error=libro");

  const { supabase, lectoraId } = await lectoraConSesion();

  // El libro tiene que ser suyo (así copiamos bien su título y portada)
  const { data: lectura } = await supabase
    .from("lecturas")
    .select("id, titulo, portada_url")
    .eq("id", lecturaId)
    .eq("lectora_id", lectoraId)
    .maybeSingle();
  if (!lectura) redirect("/sala?error=libro");

  await cerrarAbiertas(supabase, lectoraId);
  const { error } = await supabase.from("sesiones_lectura").insert({
    lectora_id: lectoraId,
    lectura_id: lectura.id,
    titulo: lectura.titulo,
    portada_url: lectura.portada_url,
  });
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect("/sala?error=guardar");
  }

  revalidatePath("/sala");
  redirect("/sala");
}

export async function terminarSesion() {
  const { supabase, lectoraId } = await lectoraConSesion();
  const { data, error } = await cerrarAbiertas(supabase, lectoraId);
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect("/sala?error=guardar");
  }

  // Calculamos cuántos minutos leyó, para felicitarla
  const sesion = data?.[0];
  const minutos = sesion
    ? Math.round((new Date(sesion.terminada_en) - new Date(sesion.empezada_en)) / 60000)
    : 0;

  revalidatePath("/sala");
  redirect(`/sala?leido=${minutos}`);
}

// ---------- Chat grupal de la sala ----------

export async function enviarMensajeSala(formulario) {
  const texto = String(formulario.get("texto") ?? "").trim();
  if (texto.length < 1 || texto.length > 1000) return;

  const { supabase, lectoraId } = await lectoraConSesion();
  const { error } = await supabase
    .from("mensajes_sala")
    .insert({ lectora_id: lectoraId, texto });
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect("/sala?error=chat#chat");
  }

  revalidatePath("/sala");
}

export async function borrarMensajeSala(formulario) {
  const id = String(formulario.get("id") ?? "");
  if (!esIdValido(id)) return;

  const { supabase, lectoraId } = await lectoraConSesion();
  await supabase.from("mensajes_sala").delete().eq("id", id).eq("lectora_id", lectoraId);

  revalidatePath("/sala");
}
