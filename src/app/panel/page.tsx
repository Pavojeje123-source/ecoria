import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth/session";
import { checkSchema, SCHEMA_STATUS_MESSAGES } from "@/lib/db/health";
import { USER_ROLE_LABELS, type UserRole } from "@/lib/db/types";

/**
 * Qué hace cada rol, en sus propias palabras.
 *
 * El panel no muestra las mismas acciones a todo el mundo, y la razón no es
 * estética: un comerciante no puede confirmar la recepción de su propio lote,
 * y ofrecerle el botón sería prometerle algo que la base va a rechazar.
 */
const ROLE_SUMMARY: Record<UserRole, { does: string[]; cannot: string }> = {
  merchant: {
    does: [
      "Declarar un lote con lo que generó el puesto",
      "Registrar que lo separó",
      "Declarar que lo entregó para su retiro",
    ],
    cannot:
      "No puedes confirmar el retiro ni la recepción de tus propios lotes: eso lo hace la contraparte. Es lo que distingue un registro de una verificación.",
  },
  collector: {
    does: ["Confirmar el retiro de los lotes que tengas asignados"],
    cannot:
      "Solo ves los lotes que te han asignado, y no puedes modificar lo que declaró el puesto.",
  },
  receiver: {
    does: [
      "Confirmar la recepción, con la cantidad que realmente llegó",
      "Rechazar una recepción, indicando el motivo",
      "Registrar a dónde fue el material",
      "Confirmar el aprovechamiento",
    ],
    cannot:
      "Registrar el destino no confirma el aprovechamiento: son dos pasos, y el segundo necesita el primero. Tampoco puedes confirmar la recepción de un lote cuyo retiro confirmaste tú.",
  },
  admin: {
    does: [
      "Asignar recolectores y receptores a cada lote",
      "Asignar el rol de cada cuenta",
    ],
    cannot:
      "No participas en el ciclo de vida de un lote: no declaras, no confirmas y no rechazas. Tampoco puedes cambiar tu propio rol.",
  },
};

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

export default async function PanelPage() {
  const session = await getSessionProfile();
  // El layout ya redirige, pero esta página no debe depender de eso para
  // tener un `session` no nulo.
  if (!session) redirect("/acceso");

  const schema = await checkSchema();
  const summary = ROLE_SUMMARY[session.role];

  return (
    <div className="bg-cream">
      <div className="mx-auto w-full max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
        <p className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
          {USER_ROLE_LABELS[session.role]}
        </p>
        <h1 className="mt-3 text-3xl leading-tight text-forest sm:text-4xl">
          Hola, {session.displayName}
        </h1>

        {schema !== "listo" ? (
          <div
            role="status"
            className="mt-8 rounded-2xl border border-amber/45 bg-amber/10 px-5 py-4"
          >
            <p className="font-mono text-[0.5625rem] tracking-[0.14em] text-[#8a5416] uppercase">
              La base de datos no está lista
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#7a4a13]">
              {SCHEMA_STATUS_MESSAGES[schema]}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#7a4a13]">
              Hasta que lo esté, este panel no puede leer ni guardar ningún
              lote. Nada de lo que veas aquí abajo está funcionando todavía.
            </p>
          </div>
        ) : null}

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          <section className="rounded-2xl border border-sage/30 bg-white p-6">
            <h2 className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
              Lo que puedes hacer
            </h2>
            <ul className="mt-4 space-y-2.5">
              {summary.does.map((item) => (
                <li
                  key={item}
                  className="flex gap-2.5 text-sm leading-relaxed text-ink"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.4375rem] inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-green"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-sage/30 bg-mint/30 p-6">
            <h2 className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
              Lo que no te corresponde
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink">
              {summary.cannot}
            </p>
          </section>
        </div>

        <div className="mt-10 border-t border-sage/25 pt-8">
          <p className="text-sm leading-relaxed text-muted">
            La lista de lotes y el pasaporte individual todavía no están
            construidos. Mientras tanto,{" "}
            <Link
              href="/demo"
              className="text-green underline decoration-sage/60 underline-offset-2 transition-colors hover:text-forest"
            >
              la demostración pública
            </Link>{" "}
            muestra el recorrido completo con datos ficticios.
          </p>
        </div>
      </div>
    </div>
  );
}
