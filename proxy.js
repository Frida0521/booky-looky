// El "portero": se ejecuta antes de cada página.
// Mantiene viva la sesión de la lectora y protege su rincón (/biblioteca).
import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { supabaseUrl, supabaseKey, supabaseListo } from "./lib/supabase/config";

export async function proxy(request) {
  let respuesta = NextResponse.next({ request });

  // Si Supabase aún no está configurado, dejamos pasar sin hacer nada.
  if (!supabaseListo) return respuesta;

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesParaGuardar, cabeceras) {
        cookiesParaGuardar.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        respuesta = NextResponse.next({ request });
        cookiesParaGuardar.forEach(({ name, value, options }) =>
          respuesta.cookies.set(name, value, options)
        );
        Object.entries(cabeceras ?? {}).forEach(([clave, valor]) =>
          respuesta.headers.set(clave, valor)
        );
      },
    },
  });

  // Importante: esto renueva la sesión si está a punto de caducar.
  const { data } = await supabase.auth.getClaims();
  const lectora = data?.claims;

  // Si alguien sin sesión intenta entrar a /biblioteca, la mandamos a /entrar.
  if (!lectora && request.nextUrl.pathname.startsWith("/biblioteca")) {
    const url = request.nextUrl.clone();
    url.pathname = "/entrar";
    return NextResponse.redirect(url);
  }

  return respuesta;
}

// En qué direcciones actúa el portero (no en imágenes ni archivos internos).
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
