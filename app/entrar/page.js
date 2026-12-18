"use client";
// Página para entrar. Hay dos formas:
//  - Con contraseña (o crear una cuenta nueva con correo y contraseña)
//  - Con enlace mágico: te llega un correo y entras sin contraseña
import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { crearClienteNavegador } from "@/lib/supabase/client";
import { supabaseListo } from "@/lib/supabase/config";
import { mensajeDeError } from "@/lib/mensajesAuth";
import Logo from "@/components/Logo";

// Mensaje que se muestra después de enviar cada tipo de correo
const MENSAJES_ENVIADO = {
  enlace: {
    titulo: "¡Revisa tu correo! 💌",
    texto: "Te enviamos un enlace mágico. Ábrelo en este mismo navegador para sentarte a leer.",
  },
  crear: {
    titulo: "¡Ya casi! 💌",
    texto: "Te enviamos un correo para confirmar tu cuenta. Pulsa el enlace (en este mismo navegador) y estarás dentro.",
  },
  recuperar: {
    titulo: "¡Revisa tu correo! 🔑",
    texto: "Te enviamos un enlace para crear una contraseña nueva. Ábrelo en este mismo navegador.",
  },
};

export default function Entrar({ searchParams }) {
  // Si volvemos aquí desde un enlace que no funcionó, la dirección trae ?error=enlace
  const { error: errorEnlace } = use(searchParams);
  const router = useRouter();

  // Ir a la biblioteca con la sesión recién abierta
  function irALaBiblioteca() {
    router.push("/biblioteca");
    router.refresh();
  }

  // "contrasena" | "enlace" | "recuperar"
  const [modo, setModo] = useState("contrasena");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  // "esperando" → "enviando" → "enviado" (o "error")
  const [estado, setEstado] = useState("esperando");
  const [enviado, setEnviado] = useState(null);
  const [mensajeError, setMensajeError] = useState("");

  function cambiarModo(nuevoModo) {
    setModo(nuevoModo);
    setEstado("esperando");
    setMensajeError("");
  }

  function mostrarError(error) {
    setMensajeError(mensajeDeError(error));
    setEstado("error");
  }

  // Dirección de vuelta para los enlaces de los correos
  const volverA = (siguiente) =>
    `${window.location.origin}/auth/confirmar${siguiente ? `?siguiente=${siguiente}` : ""}`;

  async function alEnviar(evento) {
    evento.preventDefault();
    // ¿Qué botón se pulsó? ("entrar" o "crear"; los otros modos tienen uno solo)
    const accion = evento.nativeEvent.submitter?.value ?? modo;
    setEstado("enviando");
    const supabase = crearClienteNavegador();

    if (accion === "entrar") {
      const { error } = await supabase.auth.signInWithPassword({
        email: correo,
        password: contrasena,
      });
      if (error) return mostrarError(error);
      // ¡Dentro! Vamos a la biblioteca
      irALaBiblioteca();
      return;
    }

    let resultado;
    if (accion === "crear") {
      resultado = await supabase.auth.signUp({
        email: correo,
        password: contrasena,
        options: { emailRedirectTo: volverA() },
      });
      // Si Supabase no pide confirmar el correo, la sesión ya está abierta
      if (!resultado.error && resultado.data.session) {
        irALaBiblioteca();
        return;
      }
    } else if (accion === "recuperar") {
      resultado = await supabase.auth.resetPasswordForEmail(correo, {
        redirectTo: volverA("/perfil/contrasena"),
      });
    } else {
      resultado = await supabase.auth.signInWithOtp({
        email: correo,
        options: { emailRedirectTo: volverA() },
      });
    }

    if (resultado.error) return mostrarError(resultado.error);
    setEnviado(MENSAJES_ENVIADO[accion]);
    setEstado("enviado");
  }

  const enviando = estado === "enviando";
  const desactivado = !supabaseListo || enviando;

  return (
    <main className="inicio">
      <Link href="/" className="logo">
        <Logo />
      </Link>

      {estado === "enviado" && enviado ? (
        <div className="tarjeta">
          <h1 className="titulo-tarjeta">{enviado.titulo}</h1>
          <p>
            {enviado.texto} Lo enviamos a <strong>{correo}</strong>.
          </p>
          <button type="button" className="boton-enlace" onClick={() => cambiarModo(modo)}>
            Volver
          </button>
        </div>
      ) : (
        <form className="tarjeta" onSubmit={alEnviar}>
          <h1 className="titulo-tarjeta">Sentarme a leer</h1>

          {modo !== "recuperar" && (
            <div className="pestanas" role="group" aria-label="Forma de entrar">
              <button
                type="button"
                className="pestana"
                aria-pressed={modo === "contrasena"}
                onClick={() => cambiarModo("contrasena")}
              >
                🔐 Contraseña
              </button>
              <button
                type="button"
                className="pestana"
                aria-pressed={modo === "enlace"}
                onClick={() => cambiarModo("enlace")}
              >
                ✨ Enlace mágico
              </button>
            </div>
          )}

          {modo === "enlace" && (
            <p>Escribe tu correo y te mandaremos un enlace mágico para entrar. Sin contraseñas. ✨</p>
          )}
          {modo === "recuperar" && (
            <p>
              Escribe tu correo y te mandaremos un enlace para crear una contraseña
              nueva. 🔑
            </p>
          )}

          <label htmlFor="correo" className="etiqueta">
            Tu correo
          </label>
          <input
            id="correo"
            type="email"
            required
            autoComplete="email"
            placeholder="lectora@ejemplo.com"
            className="campo"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
          />

          {modo === "contrasena" && (
            <>
              <label htmlFor="contrasena" className="etiqueta">
                Tu contraseña
              </label>
              <input
                id="contrasena"
                type="password"
                required
                minLength={8}
                autoComplete="current-password"
                placeholder="Mínimo 8 caracteres"
                className="campo"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
              />
              <button type="submit" value="entrar" className="boton-rosa" disabled={desactivado}>
                {enviando ? "Un momentito…" : "Entrar"}
              </button>
              <button type="submit" value="crear" className="boton-secundario" disabled={desactivado}>
                Crear cuenta nueva
              </button>
              <button type="button" className="boton-enlace" onClick={() => cambiarModo("recuperar")}>
                ¿Olvidaste tu contraseña?
              </button>
            </>
          )}

          {modo === "enlace" && (
            <button type="submit" value="enlace" className="boton-rosa" disabled={desactivado}>
              {enviando ? "Enviando…" : "Enviarme el enlace"}
            </button>
          )}

          {modo === "recuperar" && (
            <>
              <button type="submit" value="recuperar" className="boton-rosa" disabled={desactivado}>
                {enviando ? "Enviando…" : "Enviarme el enlace"}
              </button>
              <button type="button" className="boton-enlace" onClick={() => cambiarModo("contrasena")}>
                ← Volver a entrar con contraseña
              </button>
            </>
          )}

          {!supabaseListo && (
            <p className="aviso">Falta conectar Supabase (revisa el archivo .env.local).</p>
          )}
          {errorEnlace && estado === "esperando" && (
            <p className="aviso" role="alert">
              Ese enlace ya no funciona (quizás caducó o lo abriste en otro
              navegador). Pide uno nuevo aquí. 🌷
            </p>
          )}
          {estado === "error" && (
            <p className="aviso" role="alert">
              {mensajeError}
            </p>
          )}
        </form>
      )}
    </main>
  );
}
