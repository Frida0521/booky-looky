"use client";
// Página para entrar: la lectora escribe su correo y le llega un enlace mágico.
import { use, useState } from "react";
import Link from "next/link";
import { crearClienteNavegador } from "@/lib/supabase/client";
import { supabaseListo } from "@/lib/supabase/config";

export default function Entrar({ searchParams }) {
  // Si volvemos aquí desde un enlace que no funcionó, la dirección trae ?error=enlace
  const { error: errorEnlace } = use(searchParams);
  const [correo, setCorreo] = useState("");
  // "esperando" → "enviando" → "enviado" (o "error")
  const [estado, setEstado] = useState("esperando");
  const [mensajeError, setMensajeError] = useState("");

  async function enviarEnlace(evento) {
    evento.preventDefault();
    setEstado("enviando");

    const supabase = crearClienteNavegador();
    const { error } = await supabase.auth.signInWithOtp({
      email: correo,
      options: {
        // Adónde vuelve la lectora al pulsar el enlace del correo
        emailRedirectTo: `${window.location.origin}/auth/confirmar`,
      },
    });

    if (error) {
      // Supabase gratis solo envía unos pocos correos por hora
      const muchosCorreos =
        error.code === "over_email_send_rate_limit" || error.status === 429;
      setMensajeError(
        muchosCorreos
          ? "Hemos enviado muchos enlaces en poco tiempo. Espera un ratito (hasta una hora) y vuelve a intentarlo. ☕"
          : `Ups, algo salió mal: ${error.message}`
      );
      setEstado("error");
    } else {
      setEstado("enviado");
    }
  }

  return (
    <main className="inicio">
      <Link href="/" className="logo">
        <span aria-hidden="true">📚</span> Booky Looky
      </Link>

      {estado === "enviado" ? (
        <div className="tarjeta">
          <h1 className="titulo-tarjeta">¡Revisa tu correo! 💌</h1>
          <p>
            Te enviamos un enlace mágico a <strong>{correo}</strong>. Ábrelo
            en este mismo navegador para sentarte a leer.
          </p>
        </div>
      ) : (
        <form className="tarjeta" onSubmit={enviarEnlace}>
          <h1 className="titulo-tarjeta">Sentarme a leer</h1>
          <p>
            Escribe tu correo y te mandaremos un enlace mágico para entrar.
            Sin contraseñas. ✨
          </p>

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

          <button
            type="submit"
            className="boton-rosa"
            disabled={!supabaseListo || estado === "enviando"}
          >
            {estado === "enviando" ? "Enviando…" : "Enviarme el enlace"}
          </button>

          {!supabaseListo && (
            <p className="aviso">
              Falta conectar Supabase (revisa el archivo .env.local).
            </p>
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
