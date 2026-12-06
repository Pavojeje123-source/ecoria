import { STAGE_LABELS } from "@/lib/demo/labels";
import { STAGES } from "@/lib/demo/types";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { IconAlert, IconArrowRight } from "@/components/visuals/icons";

/**
 * Presentación del prototipo.
 *
 * Es un Server Component: no tiene estado, así que no hace falta enviar su
 * código al navegador aunque viva dentro del árbol de la demostración.
 */
export function DemoIntro() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 pt-12 pb-8 sm:px-8 sm:pt-16">
      <div className="max-w-3xl">
        <Eyebrow>Pasaporte ECORIA</Eyebrow>
        <h1 className="mt-6 text-[1.875rem] leading-[1.1] font-semibold tracking-[-0.025em] text-forest text-balance sm:text-4xl lg:text-[2.875rem]">
          Cada residuo tiene una historia que podemos{" "}
          <span className="font-display font-normal italic text-green">
            seguir
          </span>
          .
        </h1>
        <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">
          Esta demostración explora cómo se vería registrar un lote de residuos
          orgánicos y seguir su recorrido desde el puesto donde se genera hasta
          una confirmación de aprovechamiento. Su propósito es tener algo
          concreto que mostrar y criticar, no reemplazar lo que ya ocurre en el
          mercado.
        </p>

        <p className="mt-6 flex gap-3 rounded-2xl border border-amber/40 bg-amber/8 px-4 py-4 text-sm leading-relaxed text-[#7a4a13] sm:px-5">
          <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-amber/20">
            <IconAlert className="h-3.5 w-3.5" />
          </span>
          <span>
            <strong className="font-medium">
              Prototipo en validación con el Mercado Campesino de Tarija.
            </strong>{" "}
            El recorrido completo ya está construido y funciona con datos de
            demostración; el siguiente paso es contrastarlo con la jornada real
            de un puesto. Dos preguntas guían esa etapa: cuánto tiempo puede
            dedicar un comerciante a registrar un lote, y qué receptores pueden
            hacerse cargo del material. Esas respuestas definen el diseño antes
            de poner nada en operación.
          </span>
        </p>
      </div>

      {/* El recorrido, como idea */}
      {/* Hasta lg las cinco pastillas no caben en una linea: envuelven. Con
          desplazamiento horizontal un telefono mostraba solo dos de las cinco
          etapas y nada indicaba que hubiera mas. */}
      <div className="mt-10 lg:overflow-x-auto">
        <ol className="flex flex-wrap items-center gap-2 gap-y-2.5 lg:min-w-max lg:flex-nowrap">
          {STAGES.map((stage, index) => (
            <li key={stage} className="flex items-center gap-2">
              <span className="flex items-center gap-2.5 rounded-full border border-forest/12 bg-white px-4 py-2.5">
                <span className="font-mono text-[0.625rem] tracking-[0.1em] text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-mono text-[0.6875rem] tracking-[0.12em] text-forest uppercase">
                  {STAGE_LABELS[stage]}
                </span>
              </span>
              {index < STAGES.length - 1 ? (
                <IconArrowRight
                  className="h-4 w-4 shrink-0 text-sage"
                />
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
