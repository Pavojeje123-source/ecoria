import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Renovación de sesión antes de renderizar (`middleware.ts` en Next 15 y
 * anteriores; renombrado a `proxy.ts` en Next 16).
 *
 * Hace dos cosas, y conviene no confundirlas:
 *
 * 1. **Renueva los tokens.** Un Server Component no puede escribir cookies,
 *    así que la renovación tiene que ocurrir aquí. Sin esto, la sesión
 *    caducaría y la persona vería una expulsión inexplicable a mitad de un
 *    turno de mercado.
 *
 * 2. **Redirige a `/acceso` si no hay sesión.** Esto es comodidad, no
 *    seguridad.
 *
 * > El proxy **no autoriza nada.** No comprueba roles, y su redirección no es
 * > una barrera: evita que alguien sin sesión vea una pantalla vacía. La
 * > comprobación real está en `src/app/panel/layout.tsx`, junto al acceso a
 * > los datos, y la autorización de verdad en las políticas RLS de la base.
 * > Si algún día esta redirección desapareciera, no debería abrirse ni un dato.
 *
 * Tampoco se lee el rol aquí a propósito: obligaría a consultar la base en
 * cada petición de activo y a duplicar una decisión que ya se toma en el
 * layout, donde además se usa.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // Sin configuración no hay sesión que renovar. Se deja pasar: el layout de
  // `/panel` resolverá que no hay acceso, y `/acceso` lo explicará. Fallar
  // aquí convertiría una configuración incompleta en un error 500 en toda la
  // aplicación.
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        // Las cookies se escriben en dos sitios: en `request`, para que el
        // render de esta misma petición vea ya la sesión renovada, y en
        // `response`, para que el navegador la guarde. Omitir el primero deja
        // al render usando el token viejo.
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // `getUser()` y no `getSession()`: valida el token contra Supabase y, de
  // paso, dispara la renovación si está por caducar.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search } = request.nextUrl;

  if (!user && pathname.startsWith("/panel")) {
    const target = request.nextUrl.clone();
    target.pathname = "/acceso";
    // Se conserva el destino para volver a donde se intentaba ir. Lo valida
    // `safeNextPath()` antes de usarlo, nunca se confía en él tal cual.
    target.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(target);
  }

  return response;
}

export const config = {
  // Solo las rutas con sesión. `/` y `/demo` son estáticas y públicas: hacerlas
  // pasar por aquí las volvería dinámicas y añadiría una consulta de red a
  // cada visita sin ninguna razón.
  matcher: ["/panel/:path*", "/acceso"],
};
