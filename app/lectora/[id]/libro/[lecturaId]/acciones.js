"use server";
// Acciones del visión board: decorar el tablero, la reseña con fotos, los pines
// y las notas.
// Supabase (con sus reglas de seguridad) comprueba además que la lectura sea tuya.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { MAXIMO_FOTOS, VALORES_FONDO, VALORES_SECCION, VALORES_TIPO_PIN, reproductorDe } from "@/lib/tablero";
import { supabaseUrl } from "@/lib/supabase/config";
import { esIdValido } from "@/lib/perfil";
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

  const { supabase, lectoraId } = await lectoraConSesion();
  const ruta = rutaDelTablero(lectoraId, lecturaId);

  if (!VALORES_FONDO.includes(fondo)) {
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

// ---------- La reseña con fotos ----------

export async function guardarResena(formulario) {
  const lecturaId = String(formulario.get("lectura_id") ?? "");
  const textos = Object.fromEntries(
    VALORES_SECCION.map((s) => [s, String(formulario.get(s) ?? "").trim()])
  );

  // 0 = sin calificar; 1 a 5 = estrellas
  const calificacion = Number(formulario.get("calificacion") ?? 0);

  const { supabase, lectoraId } = await lectoraConSesion();
  const ruta = rutaDelTablero(lectoraId, lecturaId);

  const calificacionValida = Number.isInteger(calificacion) && calificacion >= 0 && calificacion <= 5;
  if (!calificacionValida || Object.values(textos).some((t) => t.length > 2000)) {
    redirect(`${ruta}?error=resena#resena`);
  }

  const { error } = await supabase
    .from("lecturas")
    .update({
      calificacion: calificacion || null,
      resena: textos.resena || null,
      ambiente: textos.ambiente || null,
      personajes: textos.personajes || null,
      actualizado_en: new Date().toISOString(),
    })
    .eq("id", lecturaId)
    .eq("lectora_id", lectoraId);
  if (error) {
    console.error("Supabase:", error.code, error.message);
    redirect(`${ruta}?error=guardar#resena`);
  }

  revalidatePath(ruta);
  redirect(`${ruta}?resena=1#resena`);
}

// La dirección pública de la carpeta de fotos de una lectora
const carpetaDeFotos = (lectoraId) =>
  `${supabaseUrl}/storage/v1/object/public/fotos-lecturas/${lectoraId}/`;

// Se llama desde el navegador después de subir la foto a Supabase Storage.
// Devuelve { error } con un texto si algo sale mal.
export async function agregarFoto({ lecturaId, seccion, url, pie }) {
  const { supabase, lectoraId } = await lectoraConSesion();
  const pieLimpio = String(pie ?? "").trim();

  const datosValidos =
    esIdValido(lecturaId) &&
    typeof url === "string" &&
    url.startsWith(`${carpetaDeFotos(lectoraId)}${lecturaId}/`) &&
    url.length <= 400 &&
    VALORES_SECCION.includes(seccion) &&
    pieLimpio.length <= 120;
  if (!datosValidos) return { error: "datos" };

  const { count } = await supabase
    .from("fotos_lectura")
    .select("id", { count: "exact", head: true })
    .eq("lectura_id", lecturaId)
    .eq("seccion", seccion);
  if ((count ?? 0) >= MAXIMO_FOTOS) return { error: "maximo" };

  const { error } = await supabase.from("fotos_lectura").insert({
    lectura_id: lecturaId,
    lectora_id: lectoraId,
    seccion,
    url,
    pie: pieLimpio || null,
  });
  if (error) {
    console.error("Supabase:", error.code, error.message);
    return { error: "guardar" };
  }

  revalidatePath(rutaDelTablero(lectoraId, lecturaId));
  return { error: null };
}

export async function quitarFoto(formulario) {
  const id = String(formulario.get("id") ?? "");
  const lecturaId = String(formulario.get("lectura_id") ?? "");

  const { supabase, lectoraId } = await lectoraConSesion();
  const { data: foto } = await supabase
    .from("fotos_lectura")
    .delete()
    .eq("id", id)
    .eq("lectora_id", lectoraId)
    .select("url")
    .maybeSingle();

  // Borramos también la imagen de la carpeta
  const carpeta = carpetaDeFotos(lectoraId);
  if (foto?.url?.startsWith(carpeta)) {
    const ruta = `${lectoraId}/${foto.url.slice(carpeta.length)}`;
    await supabase.storage.from("fotos-lecturas").remove([ruta]);
  }

  revalidatePath(rutaDelTablero(lectoraId, lecturaId));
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
