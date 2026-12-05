import { USER_ROLE_LABELS, type UserRole } from "@/lib/db/types";
import { signOutAction } from "@/lib/auth/actions";

/**
 * Banda permanente del panel real.
 *
 * Verde, frente a la banda ámbar de `/demo`. La distinción no es decorativa:
 * la demostración y el panel manejan datos de naturaleza opuesta —ficticios y
 * reales— y en ningún momento debe haber duda sobre dónde está la persona.
 * El rol de la sesión aparece aquí porque determina qué puede hacer.
 *
 * Es un Server Component: el cierre de sesión es un `<form>` con una Server
 * Action, así que no necesita JavaScript en el cliente.
 */
export function PanelBanner({
  role,
  displayName,
}: {
  role: UserRole;
  displayName: string;
}) {
  return (
    <div className="sticky top-[4.5rem] z-40 border-y border-green/30 bg-mint/70 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-2.5 sm:px-8">
        <p className="flex items-center gap-2.5 font-mono text-[0.625rem] leading-tight tracking-[0.12em] text-forest uppercase sm:text-[0.6875rem]">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-green"
          />
          Datos reales — {USER_ROLE_LABELS[role]}
        </p>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted">{displayName}</span>
          <form action={signOutAction}>
            <button
              type="submit"
              className="inline-flex items-center rounded-full border border-green/40 bg-white/70 px-3 py-1.5 text-xs font-medium text-forest transition-colors hover:border-green hover:bg-white"
            >
              Salir
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
