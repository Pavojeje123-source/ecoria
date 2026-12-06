import { STAGE_LABELS } from "@/lib/demo/labels";
import type { Stage } from "@/lib/demo/types";

type GuideRole = "comerciante" | "pasaporte" | "receptor";

/**
 * El recorrido de la demostración, paso a paso.
 *
 * Cada panel por separado ya se explica solo. Lo que no se explicaba era el
 * traspaso entre paneles: después de registrar una entrega hay que cambiar al
 * panel del receptor, y nada lo decía. Esta guía nombra el panel de cada paso
 * y lleva hasta él.
 */
const STEPS: readonly {
  stage: Stage;
  action: string;
  role: GuideRole;
  roleLabel: string;
}[] = [
  {
    stage: "generado",
    action: "El puesto anota el residuo que acaba de salir.",
    role: "comerciante",
    roleLabel: "Comerciante",
  },
  {
    stage: "separado",
    action: "Se clasifica el tipo y se declara cuánto es, a ojo o pesado.",
    role: "comerciante",
    roleLabel: "Comerciante",
  },
  {
    stage: "entregado",
    action: "Se registra la salida hacia quien lo recoge.",
    role: "comerciante",
    roleLabel: "Comerciante",
  },
  {
    stage: "recibido",
    action: "La contraparte confirma la recepción y anota cuánto llegó.",
    role: "receptor",
    roleLabel: "Receptor",
  },
  {
    stage: "aprovechado",
    action: "Se registra el destino y se confirma el aprovechamiento.",
    role: "receptor",
    roleLabel: "Receptor",
  },
];

export function DemoGuide({
  activeRole,
  onGo,
}: {
  activeRole: GuideRole;
  onGo: (role: GuideRole) => void;
}) {
  return (
    <section
      aria-labelledby="recorrido-demo"
      className="rounded-2xl border border-forest/10 bg-white p-5 sm:p-6"
    >
      <h2
        id="recorrido-demo"
        className="font-mono text-[0.6875rem] tracking-[0.18em] text-muted uppercase"
      >
        Recorrido de la demostración
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
        Cinco pasos y dos paneles distintos. El panel indicado en cada paso es
        donde ocurre la acción: toca el nombre para ir hasta él.
      </p>

      <ol className="mt-5 grid gap-2.5 lg:grid-cols-5 lg:gap-3">
        {STEPS.map((step, index) => {
          const here = activeRole === step.role;
          return (
            <li
              key={step.stage}
              className={`flex gap-3 rounded-xl border p-3.5 transition-colors duration-200 lg:flex-col lg:gap-2 ${
                here
                  ? "border-forest/25 bg-mint/30"
                  : "border-forest/10 bg-cream"
              }`}
            >
              <span
                aria-hidden="true"
                className="mt-0.5 font-mono text-[0.6875rem] tracking-[0.1em] text-amber lg:mt-0"
              >
                0{index + 1}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-forest">
                  {STAGE_LABELS[step.stage]}
                </p>
                <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted">
                  {step.action}
                </p>
                <button
                  type="button"
                  onClick={() => onGo(step.role)}
                  className="mt-2.5 inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-forest/15 bg-white px-3 py-1.5 text-[0.8125rem] font-medium text-forest transition-colors duration-200 hover:border-forest/30 hover:bg-mint/40"
                >
                  Panel: {step.roleLabel}
                  {here ? (
                    <span className="font-normal text-muted">· abierto</span>
                  ) : null}
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-5 border-t border-forest/10 pt-4 text-sm leading-relaxed text-muted">
        El tercer panel, <strong className="font-medium text-forest">Pasaporte
        del residuo</strong>, no agrega pasos: muestra la cadena completa de un
        lote y distingue lo que alguien declaró de lo que una contraparte
        confirmó.
      </p>
    </section>
  );
}
