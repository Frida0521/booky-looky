"use server";
// Acciones de los clubes: crear, unirse, salirse, comentar y borrar.
// Supabase (con sus reglas de seguridad) comprueba además quién puede hacer qué.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { esIdValido } from "@/lib/perfil";
import { EMOJIS_CLUB } from "@/lib/clubes";
import { esPortadaValida } from "@/lib/portadas";

async function lectoraConSesion() {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const lectora = data?.claims;
  if (!lectora) redirect("/entrar");
  return { supabase, lectoraId: lectora.sub };
}

// Lee el id del club del formulario; si no tiene buena forma, volvemos a la lista
function idDelClub(formulario) {
  const id = String(formulario.get("club_id") ?? "");
  if (!esIdValido(id)) redirect("/clubes");
  return id;
}

export async function crearClub(formulario) {
  const nombre = String(formulario.get("nombre") ?? "").trim();
  const emoji = String(formulario.get("emoji") ?? "");
  const descripcion = String(formulario.get("descripcion") ?? "").trim();
  const libroTitulo = String(formulario.get("libro_titulo") ?? "").trim();
  const libroAutora = String(formulario.get("libro_autora") ?? "").trim();
  const portada = String(formulario.get("portada_url") ?? "");

  const datosValidos =
    nombre.length >= 1 &&
    nombre.length <= 60 &&
    EMOJIS_CLUB.includes(emoji) &&
    descripcion.length <= 300 &&
    libroTitulo.length >= 1 &&
    libroTitulo.length <= 150 &&
    libroAutora.length <= 100 &&
    (portada === "" || esPortadaValida(portada));
  if (!datosValidos) redirect("/clubes?error=datos");

  const { supabase, lectoraId } = await lectoraConSesion();

  const { data: club, error } = await supabase
    .from("clubes")
    .insert({
      nombre,
      emoji,
      descripcion: descripcion || null,
      libro_titulo: libroTitulo,
      libro_autora: libroAutora || null,
      portada_url: portada || null,
      creadora_id: lectoraId,
    })
    .select("id")
    .single();
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect("/clubes?error=guardar");
  }

  // Quien crea el club entra en él automáticamente
  await supabase
    .from("miembros_club")
    .insert({ club_id: club.id, lectora_id: lectoraId });

  revalidatePath("/clubes");
  redirect(`/clubes/${club.id}`);
}

export async function unirmeAlClub(formulario) {
  const clubId = idDelClub(formulario);
  const { supabase, lectoraId } = await lectoraConSesion();

  const { error } = await supabase
    .from("miembros_club")
    .insert({ club_id: clubId, lectora_id: lectoraId });
  // 23505 = ya era miembro: no pasa nada
  if (error && error.code !== "23505") redirect(`/clubes/${clubId}?error=guardar`);

  revalidatePath(`/clubes/${clubId}`);
  revalidatePath("/clubes");
}

export async function salirmeDelClub(formulario) {
  const clubId = idDelClub(formulario);
  const { supabase, lectoraId } = await lectoraConSesion();

  await supabase
    .from("miembros_club")
    .delete()
    .eq("club_id", clubId)
    .eq("lectora_id", lectoraId);

  revalidatePath(`/clubes/${clubId}`);
  revalidatePath("/clubes");
}

export async function comentar(formulario) {
  const clubId = idDelClub(formulario);
  const texto = String(formulario.get("texto") ?? "").trim();
  if (texto.length < 1 || texto.length > 1000) {
    redirect(`/clubes/${clubId}?error=comentario`);
  }

  const { supabase, lectoraId } = await lectoraConSesion();
  const { error } = await supabase
    .from("comentarios_club")
    .insert({ club_id: clubId, lectora_id: lectoraId, texto });
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect(`/clubes/${clubId}?error=guardar`);
  }

  revalidatePath(`/clubes/${clubId}`);
}

export async function borrarComentario(formulario) {
  const clubId = idDelClub(formulario);
  const id = String(formulario.get("id") ?? "");
  if (!esIdValido(id)) redirect(`/clubes/${clubId}`);

  const { supabase, lectoraId } = await lectoraConSesion();
  await supabase
    .from("comentarios_club")
    .delete()
    .eq("id", id)
    .eq("lectora_id", lectoraId);

  revalidatePath(`/clubes/${clubId}`);
}

export async function borrarClub(formulario) {
  const clubId = idDelClub(formulario);
  const { supabase, lectoraId } = await lectoraConSesion();

  const { error } = await supabase
    .from("clubes")
    .delete()
    .eq("id", clubId)
    .eq("creadora_id", lectoraId);
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect(`/clubes/${clubId}?error=guardar`);
  }

  revalidatePath("/clubes");
  redirect("/clubes");
}
