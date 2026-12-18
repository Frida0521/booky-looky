// Conexión a Supabase desde el SERVIDOR (páginas normales y rutas).
// Usa las "cookies" del navegador para saber quién ha iniciado sesión.
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseUrl, supabaseKey } from "./config";

export async function crearClienteServidor() {
  const almacenCookies = await cookies();

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return almacenCookies.getAll();
      },
      setAll(cookiesParaGuardar) {
        try {
          cookiesParaGuardar.forEach(({ name, value, options }) =>
            almacenCookies.set(name, value, options)
          );
        } catch {
          // Las páginas no pueden guardar cookies; de eso se encarga proxy.js.
        }
      },
    },
  });
}
