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

// ---------- Varios libros por club ----------

// Una miembro propone un libro para la lista de "próximos"
export async function proponerLibro(formulario) {
  const clubId = idDelClub(formulario);
  const titulo = String(formulario.get("titulo") ?? "").trim();
  const autora = String(formulario.get("autora") ?? "").trim();
  const portada = String(formulario.get("portada_url") ?? "");

  const datosValidos =
    titulo.length >= 1 &&
    titulo.length <= 150 &&
    autora.length <= 100 &&
    (portada === "" || esPortadaValida(portada));
  if (!datosValidos) redirect(`/clubes/${clubId}?error=libro#libros`);

  const { supabase, lectoraId } = await lectoraConSesion();
  const { error } = await supabase.from("libros_club").insert({
    club_id: clubId,
    titulo,
    autora: autora || null,
    portada_url: portada || null,
    agregado_por: lectoraId,
  });
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect(`/clubes/${clubId}?error=guardar#libros`);
  }

  revalidatePath(`/clubes/${clubId}`);
}

// Quitar un libro de la lista (quien lo propuso o la creadora; lo asegura Supabase)
export async function quitarLibro(formulario) {
  const clubId = idDelClub(formulario);
  const id = String(formulario.get("id") ?? "");
  if (!esIdValido(id)) redirect(`/clubes/${clubId}`);

  const { supabase } = await lectoraConSesion();
  await supabase.from("libros_club").delete().eq("id", id).eq("club_id", clubId);

  revalidatePath(`/clubes/${clubId}`);
}

// La creadora pasa al siguiente libro: el actual va a "Ya leímos"
// y el elegido de "Próximos" se convierte en el libro actual.
export async function empezarLibro(formulario) {
  const clubId = idDelClub(formulario);
  const id = String(formulario.get("id") ?? "");
  if (!esIdValido(id)) redirect(`/clubes/${clubId}`);

  const { supabase, lectoraId } = await lectoraConSesion();

  const [{ data: club }, { data: siguiente }] = await Promise.all([
    supabase
      .from("clubes")
      .select("libro_titulo, libro_autora, portada_url")
      .eq("id", clubId)
      .eq("creadora_id", lectoraId)
      .maybeSingle(),
    supabase
      .from("libros_club")
      .select("id, titulo, autora, portada_url")
      .eq("id", id)
      .eq("club_id", clubId)
      .eq("estado", "siguiente")
      .maybeSingle(),
  ]);
  if (!club || !siguiente) redirect(`/clubes/${clubId}?error=guardar`);

  // 1. El libro actual pasa a "Ya leímos"
  const { error: errorLeido } = await supabase.from("libros_club").insert({
    club_id: clubId,
    titulo: club.libro_titulo,
    autora: club.libro_autora,
    portada_url: club.portada_url,
    estado: "leido",
    agregado_por: lectoraId,
    terminado_en: new Date().toISOString(),
  });
  if (errorLeido) {
    console.error("Supabase:", errorLeido.code, errorLeido.message);
    redirect(`/clubes/${clubId}?error=guardar`);
  }

  // 2. El elegido se convierte en el libro actual
  const { error: errorClub } = await supabase
    .from("clubes")
    .update({
      libro_titulo: siguiente.titulo,
      libro_autora: siguiente.autora,
      portada_url: siguiente.portada_url,
    })
    .eq("id", clubId)
    .eq("creadora_id", lectoraId);
  if (errorClub) {
    console.error("Supabase:", errorClub.code, errorClub.message);
    redirect(`/clubes/${clubId}?error=guardar`);
  }

  // 3. Y sale de la lista de próximos
  await supabase.from("libros_club").delete().eq("id", siguiente.id);

  revalidatePath(`/clubes/${clubId}`);
  revalidatePath("/clubes");
  redirect(`/clubes/${clubId}?nuevo=1`);
}
