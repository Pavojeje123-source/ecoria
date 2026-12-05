import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { UserRole } from "@/lib/db/types";

// Reexportada para que quien ya pide la sesión no tenga que importar dos
// módulos; la implementación vive aparte para poder probarla sin `next/headers`.
export { safeNextPath } from "./next-path";

/**
 * Identidad y rol de la sesión, resueltos en el servidor.
 *
 * Dos decisiones que no deben cambiarse sin pensarlo:
 *
 * 1. Se usa `getUser()`, no `getSession()`. `getSession()` lee la cookie y
 *    confía en ella; `getUser()` valida el token contra Supabase. Una cookie
 *    es un dato que envía el navegador, y el navegador no es de confianza.
 *
 * 2. El rol se lee de `public.profiles`, no del token ni de los metadatos del
 *    usuario. Los metadatos son escribibles desde el cliente: leer el rol de
 *    ahí permitiría a cualquiera nombrarse administrador.
 */

export type SessionProfile = {
  userId: string;
  role: UserRole;
  displayName: string;
  /** Para mostrar con qué cuenta se entró. No se registra en ningún log. */
  email: string | null;
};

const ROLES: readonly UserRole[] = [
  "merchant",
  "collector",
  "receiver",
  "admin",
];

function parseRole(value: unknown): UserRole | null {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value)
    ? (value as UserRole)
    : null;
}

/**
 * La sesión actual, o `null`.
 *
 * Devuelve `null` —y no lanza— cuando no hay sesión, cuando no existe perfil
 * y cuando falta la configuración de Supabase. En todos esos casos el
 * resultado correcto es «sin acceso», y propagar una excepción solo
 * convertiría una redirección en un error 500.
 *
 * Nunca devuelve un rol por omisión. Si el rol no se puede leer, no hay
 * sesión utilizable: suponer el rol más bajo sería adivinar un permiso.
 */
export async function getSessionProfile(): Promise<SessionProfile | null> {
  let supabase;
  try {
    supabase = await createSupabaseServerClient();
  } catch {
    // Falta NEXT_PUBLIC_SUPABASE_URL o la clave publicable. El mensaje de
    // `env.ts` nombra las variables sin revelar valores; aquí no se propaga
    // nada al usuario.
    return null;
  }

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, display_name")
    .eq("id", data.user.id)
    .maybeSingle();

  // Sin perfil no hay rol, y sin rol no hay autorización posible. Puede pasar
  // si las migraciones no están aplicadas: la cuenta existe en auth.users pero
  // la tabla no.
  if (profileError || !profile) return null;

  const role = parseRole(profile.role);
  if (!role) return null;

  return {
    userId: data.user.id,
    role,
    displayName:
      typeof profile.display_name === "string" && profile.display_name.trim()
        ? profile.display_name
        : "Participante",
    email: data.user.email ?? null,
  };
}
