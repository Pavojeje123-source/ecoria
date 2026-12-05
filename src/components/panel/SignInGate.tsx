import { redirect } from "next/navigation";
import { SignInForm } from "./SignInForm";
import { getSessionProfile } from "@/lib/auth/session";
import { safeNextPath } from "@/lib/auth/next-path";

/**
 * La parte de `/acceso` que depende de la petición.
 *
 * Está separada de la página para que el armazón —título, explicación, enlace
 * a la demostración— se prerenderice y llegue al instante, mientras esto se
 * resuelve en streaming dentro de un `<Suspense>`. Con Cache Components
 * activado, leer `searchParams` o cookies en el cuerpo de la página
 * impediría prerenderizar la ruta entera.
 */
export async function SignInGate({
  nextParam,
}: {
  nextParam: Promise<string | string[] | undefined>;
}) {
  const raw = await nextParam;
  const next = safeNextPath(Array.isArray(raw) ? raw[0] : raw);

  // Con sesión abierta, esta pantalla no tiene nada que ofrecer.
  const session = await getSessionProfile();
  if (session) redirect(next);

  return <SignInForm next={next} />;
}

/** Hueco del mismo alto aproximado, para que el armazón no salte. */
export function SignInGateFallback() {
  return (
    <div className="mt-8 space-y-5" aria-hidden="true">
      <div className="h-[4.75rem] rounded-xl bg-sage/10" />
      <div className="h-[4.75rem] rounded-xl bg-sage/10" />
      <div className="h-[3.25rem] rounded-full bg-sage/15" />
    </div>
  );
}
