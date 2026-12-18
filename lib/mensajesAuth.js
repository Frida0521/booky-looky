// Traduce los errores de Supabase a mensajes amables en español.
export function mensajeDeError(error) {
  const porCodigo = {
    invalid_credentials: "El correo o la contraseña no coinciden. ¿Lo intentas otra vez? 🌷",
    email_not_confirmed:
      "Primero confirma tu cuenta con el enlace que te enviamos por correo. 💌",
    user_already_exists:
      "Ya existe una cuenta con ese correo. Prueba a entrar o recupera tu contraseña.",
    email_exists:
      "Ya existe una cuenta con ese correo. Prueba a entrar o recupera tu contraseña.",
    weak_password: "Esa contraseña es muy débil. Usa al menos 8 caracteres. 🔐",
    same_password: "La contraseña nueva tiene que ser distinta de la anterior.",
    over_email_send_rate_limit:
      "Hemos enviado muchos correos en poco tiempo. Espera un ratito y vuelve a intentarlo. ☕",
    over_request_rate_limit:
      "Demasiados intentos seguidos. Espera un ratito y vuelve a intentarlo. ☕",
    session_not_found: "Tu sesión caducó. Vuelve a entrar, por favor.",
  };
  if (error?.code && porCodigo[error.code]) return porCodigo[error.code];
  if (error?.status === 429) return porCodigo.over_request_rate_limit;
  return `Ups, algo salió mal: ${error?.message ?? "error desconocido"}`;
}
