"use server";
// Acciones del visión board: decorar el tablero, poner pines y quitarlos.
// Supabase (con sus reglas de seguridad) comprueba además que la lectura sea tuya.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { VALORES_FONDO, VALORES_TIPO_PIN, reproductorDe } from "@/lib/tablero";
import { VALORES_TIPO_BLOQUE } from "@/lib/bloques";

async function lectoraConSesion() {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const lectora = data?.claims;
  if (!lectora) redirect("/entrar");
  return { supabase, lectoraId: lectora.sub };
}

const rutaDelTablero = (lectoraId, lecturaId) =>
  `/lectora/${lectoraId}/libro/${lecturaId}`;

export async function guardarTablero(formulario) {
  const lecturaId = String(formulario.get("lectura_id") ?? "");
  const fondo = String(formulario.get("fondo") ?? "");
  const playlist = String(formulario.get("playlist_url") ?? "").trim();
  const resena = String(formulario.get("resena") ?? "").trim();

  const { supabase, lectoraId } = await lectoraConSesion();
  const ruta = rutaDelTablero(lectoraId, lecturaId);

  if (!VALORES_FONDO.includes(fondo) || resena.length > 2000) {
    redirect(`${ruta}?error=datos`);
  }
  // La playlist es opcional, pero si la pones tiene que ser de Spotify o YouTube
  if (playlist && (playlist.length > 300 || !reproductorDe(playlist))) {
    redirect(`${ruta}?error=playlist`);
  }

  const { error } = await supabase
    .from("lecturas")
    .update({
      fondo,
      playlist_url: playlist || null,
      resena: resena || null,
      actualizado_en: new Date().toISOString(),
    })
    .eq("id", lecturaId)
    .eq("lectora_id", lectoraId);
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect(`${ruta}?error=guardar`);
  }

  revalidatePath(ruta);
  redirect(ruta);
}

export async function agregarPin(formulario) {
  const lecturaId = String(formulario.get("lectura_id") ?? "");
  const tipo = String(formulario.get("tipo") ?? "");
  const pagina = String(formulario.get("pagina") ?? "").trim();
  const texto = String(formulario.get("texto") ?? "").trim();

  const { supabase, lectoraId } = await lectoraConSesion();
  const ruta = rutaDelTablero(lectoraId, lecturaId);

  const datosValidos =
    VALORES_TIPO_PIN.includes(tipo) &&
    pagina.length <= 20 &&
    texto.length >= 1 &&
    texto.length <= 500;
  if (!datosValidos) redirect(`${ruta}?error=pin`);

  const { error } = await supabase.from("pines").insert({
    lectura_id: lecturaId,
    lectora_id: lectoraId,
    tipo,
    pagina: pagina || null,
    texto,
  });
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect(`${ruta}?error=guardar`);
  }

  revalidatePath(ruta);
}

export async function quitarPin(formulario) {
  const id = String(formulario.get("id") ?? "");
  const lecturaId = String(formulario.get("lectura_id") ?? "");

  const { supabase, lectoraId } = await lectoraConSesion();
  await supabase.from("pines").delete().eq("id", id).eq("lectora_id", lectoraId);

  revalidatePath(rutaDelTablero(lectoraId, lecturaId));
}

// ---------- Bloques tipo Notion ("Mis notas") ----------

// Comprueba los datos de un bloque. Devuelve el contenido limpio o null si no vale.
function contenidoDeBloque(tipo, contenido) {
  if (!VALORES_TIPO_BLOQUE.includes(tipo)) return null;
  if (tipo === "separador") return "";
  if (contenido.length < 1 || contenido.length > 2000) return null;
  return contenido;
}

export async function agregarBloque(formulario) {
  const lecturaId = String(formulario.get("lectura_id") ?? "");
  const tipo = String(formulario.get("tipo") ?? "");
  const contenido = contenidoDeBloque(tipo, String(formulario.get("contenido") ?? "").trim());

  const { supabase, lectoraId } = await lectoraConSesion();
  const ruta = rutaDelTablero(lectoraId, lecturaId);
  if (contenido === null) redirect(`${ruta}?error=bloque#notas`);

  // El bloque nuevo va al final
  const { data: ultimo } = await supabase
    .from("bloques")
    .select("orden")
    .eq("lectura_id", lecturaId)
    .order("orden", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("bloques").insert({
    lectura_id: lecturaId,
    lectora_id: lectoraId,
    tipo,
    contenido,
    orden: (ultimo?.orden ?? 0) + 1,
  });
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect(`${ruta}?error=guardar#notas`);
  }

  revalidatePath(ruta);
}

export async function editarBloque(formulario) {
  const id = String(formulario.get("id") ?? "");
  const lecturaId = String(formulario.get("lectura_id") ?? "");
  const tipo = String(formulario.get("tipo") ?? "");
  const contenido = contenidoDeBloque(tipo, String(formulario.get("contenido") ?? "").trim());

  const { supabase, lectoraId } = await lectoraConSesion();
  const ruta = rutaDelTablero(lectoraId, lecturaId);
  if (contenido === null) redirect(`${ruta}?error=bloque#notas`);

  const { error } = await supabase
    .from("bloques")
    .update({ tipo, contenido })
    .eq("id", id)
    .eq("lectora_id", lectoraId);
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect(`${ruta}?error=guardar#notas`);
  }

  revalidatePath(ruta);
  redirect(`${ruta}#bloque-${id}`);
}

// Sube o baja un bloque: lo cambia de sitio con su vecino
export async function moverBloque(formulario) {
  const id = String(formulario.get("id") ?? "");
  const lecturaId = String(formulario.get("lectura_id") ?? "");
  const direccion = String(formulario.get("direccion") ?? "");

  const { supabase, lectoraId } = await lectoraConSesion();
  const ruta = rutaDelTablero(lectoraId, lecturaId);

  const { data: bloques } = await supabase
    .from("bloques")
    .select("id, orden")
    .eq("lectura_id", lecturaId)
    .eq("lectora_id", lectoraId)
    .order("orden", { ascending: true })
    .order("creado_en", { ascending: true });

  const lista = bloques ?? [];
  const posicion = lista.findIndex((b) => b.id === id);
  const vecina = direccion === "arriba" ? posicion - 1 : posicion + 1;
  if (posicion === -1 || vecina < 0 || vecina >= lista.length) return;

  // Numeramos todos de nuevo (1, 2, 3…) con los dos bloques intercambiados
  [lista[posicion], lista[vecina]] = [lista[vecina], lista[posicion]];
  await Promise.all(
    lista.map((bloque, i) =>
      bloque.orden === i + 1
        ? null
        : supabase
            .from("bloques")
            .update({ orden: i + 1 })
            .eq("id", bloque.id)
            .eq("lectora_id", lectoraId)
    )
  );

  revalidatePath(ruta);
}

export async function quitarBloque(formulario) {
  const id = String(formulario.get("id") ?? "");
  const lecturaId = String(formulario.get("lectura_id") ?? "");

  const { supabase, lectoraId } = await lectoraConSesion();
  await supabase.from("bloques").delete().eq("id", id).eq("lectora_id", lectoraId);

  revalidatePath(rutaDelTablero(lectoraId, lecturaId));
}
