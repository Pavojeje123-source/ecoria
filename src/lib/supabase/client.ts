import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "./env";

/**
 * Cliente de Supabase para componentes de cliente.
 *
 * Usa exclusivamente la clave publicable, así que todo acceso a datos queda
 * sujeto a las políticas RLS de la base. Que un botón no se muestre en la
 * interfaz no protege nada: la autorización se define en la base de datos.
 *
 * Todavía sin consumidores: la página de inicio es pública y estática. Existe
 * para que la primera funcionalidad con datos no tenga que improvisar la
 * separación cliente/servidor.
 */
export function createSupabaseBrowserClient() {
  const { url, key } = getSupabasePublicConfig();
  return createBrowserClient(url, key);
}
