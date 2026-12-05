/**
 * Lectura de la configuración pública de Supabase.
 *
 * Solo se exponen `NEXT_PUBLIC_SUPABASE_URL` y la clave publicable, que están
 * pensadas para viajar al navegador. La clave `service_role` nunca se lee
 * desde aquí: no debe existir en ningún módulo que pueda llegar al cliente.
 */
export function getSupabasePublicConfig(): { url: string; key: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    // El mensaje nombra las variables que faltan, nunca sus valores.
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Revisa .env.local (ver .env.example).",
    );
  }

  return { url, key };
}
