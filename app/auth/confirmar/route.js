// Aquí llega la lectora al pulsar el enlace mágico del correo.
// Comprobamos el enlace con Supabase y, si es válido, abrimos su sesión.
import { NextResponse } from "next/server";
import { crearClienteServidor } from "@/lib/supabase/server";

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const codigo = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const tipo = searchParams.get("type");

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
  return NextResponse.redirect(`${origin}/biblioteca`);
}
