// Lee la dirección y la llave pública de Supabase.
// Vercel las guarda solas; en tu ordenador van en el archivo .env.local.
// La llave "publishable" (pública) se puede usar en el navegador sin peligro.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

export const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// ¿Tenemos todo lo necesario para hablar con Supabase?
export const supabaseListo = Boolean(supabaseUrl && supabaseKey);
