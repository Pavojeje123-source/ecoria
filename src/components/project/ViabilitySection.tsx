import { Eyebrow } from "@/components/ui/Eyebrow";
import { ProvenanceTag } from "@/components/ui/ProvenanceTag";
import { Section } from "@/components/ui/Section";
import { COST_STRUCTURE, SUSTAINABILITY_PATHS } from "@/content/evidence";

/**
 * Viabilidad económica.
 *
 * Sin cifras, a propósito. No las tenemos, y un modelo económico con números
 * inventados es la forma más rápida de que alguien deje de creer el resto de
 * la presentación. Lo que sí se puede decir con precisión es la estructura: qué
 * partidas existen, cuáles son casi cero por decisiones ya tomadas y cuáles
 * están en blanco.
 */
export function ViabilitySection() {
  return (
    <Section id="viabilidad" tone="cream" aria-labelledby="viabilidad-titulo">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <Eyebrow>Viabilidad</Eyebrow>
          <h2
            id="viabilidad-titulo"
            className="mt-6 text-[1.875rem] leading-[1.12] font-semibold tracking-[-0.02em] text-forest text-balance sm:text-4xl"
          >
            Lo que cuesta sostener esto, y lo que queda por{" "}
            <span className="font-display font-normal italic text-amber">
              confirmar
            </span>
            .
          </h2>
        </div>
        <div className="flex flex-col justify-end gap-4">
          <p className="text-base leading-relaxed text-muted sm:text-lg">
            Todavía no ponemos cifras en bolivianos: cotizarlas forma parte del
            trabajo de campo. Lo que sí está claro es la forma del coste, y hay
            una conclusión que cambia la conversación:{" "}
            <strong className="font-medium text-forest">
              la parte de software cuesta prácticamente cero
            </strong>
            . Lo que habría que financiar son recipientes, acompañamiento y
            transporte.
          </p>
        </div>
      </div>

      {/* Estructura de coste */}
      <div className="mt-14 lg:mt-20">
        <p className="font-mono text-[0.6875rem] tracking-[0.18em] text-muted uppercase">
          Estructura de coste
        </p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COST_STRUCTURE.map((line) => (
            <li
              key={line.concept}
              className="flex flex-col rounded-2xl border border-forest/10 bg-white p-5 sm:p-6"
            >
              <h3 className="text-base font-semibold text-forest">
                {line.concept}
              </h3>
              <ProvenanceTag
                provenance={line.provenance}
                className="mt-3 self-start"
              />
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {line.provenance.detail}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* Vías de sostenimiento */}
      <div className="mt-12 lg:mt-16">
        <p className="font-mono text-[0.6875rem] tracking-[0.18em] text-muted uppercase">
          Vías de sostenimiento, por orden de credibilidad hoy
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          Ninguna está acordada con nadie. Cada una lleva escrita la condición
          que tendría que cumplirse para funcionar, porque sin esa condición es
          una intención y no un plan.
        </p>
        <ol className="mt-6 flex flex-col gap-4">
          {SUSTAINABILITY_PATHS.map((path, index) => (
            <li
              key={path.title}
              className="grid gap-5 rounded-2xl border border-forest/10 bg-white p-6 sm:p-7 lg:grid-cols-[auto_1fr_1fr] lg:items-start lg:gap-8"
            >
              <span className="font-mono text-[0.6875rem] tracking-[0.18em] text-sage uppercase lg:pt-1">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-base font-semibold text-forest sm:text-lg">
                  {path.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {path.description}
                </p>
              </div>
              <div className="border-t border-sage/30 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                <p className="font-mono text-[0.5625rem] tracking-[0.14em] text-green uppercase">
                  Requiere
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink">
                  {path.requires}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
