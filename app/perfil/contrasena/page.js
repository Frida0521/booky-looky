"use client";
// Crear o cambiar tu contraseña (solo con la sesión iniciada).
// Aquí llegas también desde el correo de "¿Olvidaste tu contraseña?".
import { useState } from "react";
import Link from "next/link";
import { crearClienteNavegador } from "@/lib/supabase/client";
import { mensajeDeError } from "@/lib/mensajesAuth";
import Logo from "@/components/Logo";

export default function CambiarContrasena() {
  const [contrasena, setContrasena] = useState("");
  const [repetida, setRepetida] = useState("");
  // "esperando" → "guardando" → "guardada" (o "error")
  const [estado, setEstado] = useState("esperando");
  const [mensajeError, setMensajeError] = useState("");

  async function guardar(evento) {
    evento.preventDefault();
    if (contrasena !== repetida) {
      setMensajeError("Las dos contraseñas no son iguales. Revísalas. 👀");
      setEstado("error");
      return;
    }

    setEstado("guardando");
    const supabase = crearClienteNavegador();
    const { error } = await supabase.auth.updateUser({ password: contrasena });

    if (error) {
      setMensajeError(mensajeDeError(error));
      setEstado("error");
    } else {
      setEstado("guardada");
    }
  }

  return (
    <main className="inicio">
      <Link href="/biblioteca" className="logo">
        <Logo />
      </Link>

      {estado === "guardada" ? (
        <div className="tarjeta">
          <h1 className="titulo-tarjeta">¡Contraseña guardada! 🔐</h1>
          <p>
            La próxima vez puedes entrar con tu correo y esta contraseña (o seguir
            usando el enlace mágico, como prefieras).
          </p>
          <Link href="/biblioteca" className="boton-rosa">
            Ir a mi biblioteca
          </Link>
        </div>
      ) : (
        <form className="tarjeta" onSubmit={guardar}>
          <h1 className="titulo-tarjeta">Mi contraseña 🔐</h1>
          <p>Elige una contraseña para entrar sin esperar el correo.</p>

          <label htmlFor="contrasena" className="etiqueta">
            Contraseña nueva
          </label>
          <input
            id="contrasena"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="Mínimo 8 caracteres"
            className="campo"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
          />

          <label htmlFor="repetida" className="etiqueta">
            Repítela
          </label>
          <input
            id="repetida"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="campo"
            value={repetida}
            onChange={(e) => setRepetida(e.target.value)}
          />

          <button type="submit" className="boton-rosa" disabled={estado === "guardando"}>
            {estado === "guardando" ? "Guardando…" : "Guardar contraseña"}
          </button>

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
