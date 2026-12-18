// Conexión a Supabase desde el NAVEGADOR (páginas con "use client").
import { createBrowserClient } from "@supabase/ssr";
import { supabaseUrl, supabaseKey } from "./config";

export function crearClienteNavegador() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
