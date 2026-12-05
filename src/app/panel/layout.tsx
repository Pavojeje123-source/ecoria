import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PanelBanner } from "@/components/panel/PanelBanner";
import { getSessionProfile } from "@/lib/auth/session";

/**
 * `instant = false`: esta ruta bloquea a propósito.
 *
 * Con Cache Components, Next exige que una ruta se pueda prerenderizar o que
 * declare que no. El panel no puede: hay que saber **quién** entra antes de
 * mostrar cualquier cosa. Un armazón estático aquí mostraría el esqueleto de
 * un panel que quizá no corresponde a esta persona, o que no debería ver en
 * absoluto. Prefiere esperar la sesión.
 */
export const instant = false;

export const metadata: Metadata = {
  title: "Panel",
  robots: { index: false, follow: false },
};

/**
 * Protección de todas las rutas bajo `/panel`.
 *
 * **Aquí está la comprobación que cuenta**, no en `src/proxy.ts`. El proxy
 * redirige antes para que la experiencia sea rápida, pero su redirección
 * podría quitarse y esta seguiría cerrando el paso. La regla es la de
 * SECURITY.md §3: no confiar en el enrutado ni en una redirección para
 * proteger algo; comprobar junto al acceso a los datos.
 *
 * Y ni siquiera esto es la autorización final: las políticas RLS de la base
 * deciden qué filas devuelve cada consulta. Si este layout fallara, un usuario
 * autenticado seguiría sin poder leer lotes ajenos.
 *
 * Leer la sesión implica leer cookies, así que estas rutas se renderizan de
 * forma dinámica. Es lo correcto para contenido por persona, y es también por
 * lo que no llevan `use cache`.
 */
export default async function PanelLayout({
  children,
}: LayoutProps<"/panel">) {
  const session = await getSessionProfile();

  if (!session) {
    // Sin `next`: si llegamos aquí sin sesión es porque el proxy no actuó o
    // porque falta el perfil, y en ninguno de los dos casos conviene devolver
    // a la persona a una ruta que volverá a rechazarla en bucle.
    redirect("/acceso");
  }

  return (
    <>
      <PanelBanner role={session.role} displayName={session.displayName} />
      {children}
    </>
  );
}
