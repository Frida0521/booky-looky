// Aquí llega la lectora al pulsar un enlace de nuestros correos
// (enlace mágico, confirmar cuenta nueva o recuperar contraseña).
// Comprobamos el enlace con Supabase y, si es válido, abrimos su sesión.
import { NextResponse } from "next/server";
import { crearClienteServidor } from "@/lib/supabase/server";

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const codigo = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const tipo = searchParams.get("type");
  // Adónde ir después (por ejemplo, a crear una contraseña nueva).
  // Solo aceptamos páginas de nuestra propia web.
  const siguiente = searchParams.get("siguiente") ?? "";
  const destino =
    siguiente.startsWith("/") && !siguiente.startsWith("//")
      ? siguiente
      : "/biblioteca";

  const supabase = await crearClienteServidor();
  let error = new Error("Enlace incompleto");

  if (codigo) {
    ({ error } = await supabase.auth.exchangeCodeForSession(codigo));
  } else if (tokenHash && tipo) {
    ({ error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: tipo,
    }));
  }

  if (error) {
    return NextResponse.redirect(`${origin}/entrar?error=enlace`);
  }
  return NextResponse.redirect(`${origin}${destino}`);
}
