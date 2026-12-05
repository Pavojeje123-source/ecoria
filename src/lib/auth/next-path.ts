/**
 * Normalización del destino de una redirección después de iniciar sesión.
 *
 * Sin módulo propio esto viviría en `session.ts`, que importa
 * `next/headers`; separarlo lo deja comprobable en una prueba sin montar
 * medio framework, y es justo la clase de función que conviene tener probada.
 */

const FALLBACK = "/panel";

/**
 * Solo se aceptan rutas internas que empiecen por `/panel`.
 *
 * Sin esto, un enlace como `/acceso?next=https://otro-sitio` convertiría la
 * pantalla de acceso en un trampolín hacia cualquier dominio: es el patrón de
 * redirección abierta que se usa en phishing, porque el enlace que ve la
 * víctima pertenece de verdad al sitio legítimo.
 *
 * Dos formas se rechazan de manera explícita porque empiezan por `/` y
 * pasarían una comprobación ingenua:
 *
 * - `//otro-sitio.com` — dirección sin protocolo; el navegador la resuelve
 *   como absoluta.
 * - `/\otro-sitio.com` — algunos navegadores tratan la barra invertida como
 *   si fuera una barra normal.
 */
export function safeNextPath(value: string | null | undefined): string {
  if (typeof value !== "string" || value.length === 0) return FALLBACK;
  if (!value.startsWith("/")) return FALLBACK;
  if (value.startsWith("//") || value.startsWith("/\\")) return FALLBACK;
  if (value !== "/panel" && !value.startsWith("/panel/")) return FALLBACK;
  return value;
}
