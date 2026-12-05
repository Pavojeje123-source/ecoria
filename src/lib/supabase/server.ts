import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "./env";

/**
 * Cliente de Supabase para el servidor (Server Components, Server Actions y
 * Route Handlers).
 *
 * Se crea uno nuevo por render: nunca se comparte entre peticiones. Lee la
 * sesión de las cookies de la petición y, cuando puede, escribe de vuelta los
 * tokens renovados.
 *
 * Notas al incorporar autenticación más adelante:
 *
 * - Verifica la identidad en el servidor con `supabase.auth.getUser()`.
 *   `getSession()` no revalida el token contra Supabase.
 * - Comprueba los permisos junto al acceso a los datos, no en el `proxy.ts`
 *   ni en una redirección: esas capas mejoran la experiencia, no autorizan.
 * - Al leer cookies, la ruta pasa a renderizarse de forma dinámica. Es lo
 *   esperado para contenido por usuario.
 */
export async function createSupabaseServerClient() {
  const { url, key } = getSupabasePublicConfig();
  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Los Server Components no pueden escribir cookies. Cuando exista
          // sesión, la renovación de tokens debe ocurrir en `proxy.ts`.
        }
      },
    },
  });
}
