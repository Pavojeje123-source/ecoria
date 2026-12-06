import { Eyebrow } from "@/components/ui/Eyebrow";
import { Section } from "@/components/ui/Section";
import { IMPACT_INDICATORS, MEASUREMENT_NOTE } from "@/content/evidence";

/**
 * Impacto esperado y cómo se mediría.
 *
 * El punto fuerte de esta sección no son los indicadores, sino de dónde salen:
 * cinco de los siete los produce el propio historial de eventos. Un sistema
 * cuyo contenido es «quién confirmó qué y cuándo» ya contiene su propia
 * medición, sin encuestas. Los dos que no, se dicen igual.
 */
export function ImpactSection() {
  const automatic = IMPACT_INDICATORS.filter((i) => i.automatic);
  const manual = IMPACT_INDICATORS.filter((i) => !i.automatic);

  return (
    <Section id="impacto" tone="white" aria-labelledby="impacto-titulo">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <Eyebrow>Impacto</Eyebrow>
          <h2
            id="impacto-titulo"
            className="mt-6 text-[1.875rem] leading-[1.12] font-semibold tracking-[-0.02em] text-forest text-balance sm:text-4xl"
          >
            Medir no es un añadido:{" "}
            <span className="font-display font-normal italic text-amber">
              es lo mismo
            </span>{" "}
            que registrar.
          </h2>
        </div>
        <div className="flex flex-col justify-end">
          <p className="text-base leading-relaxed text-muted sm:text-lg">
            {MEASUREMENT_NOTE}
          </p>
        </div>
      </div>

      <div className="mt-14 lg:mt-20">
        <p className="font-mono text-[0.6875rem] tracking-[0.18em] text-green uppercase">
          Sale del propio historial, sin pedir nada extra
        </p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {automatic.map((indicator) => (
            <li
              key={indicator.name}
              className="flex flex-col rounded-2xl border border-green/25 bg-mint/30 p-5 sm:p-6"
            >
              <h3 className="text-base font-semibold text-forest">
                {indicator.name}
              </h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink">
                {indicator.question}
              </p>
              <p className="mt-4 border-t border-green/20 pt-3 font-mono text-[0.625rem] leading-relaxed text-muted">
                {indicator.source}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10">
        <p className="font-mono text-[0.6875rem] tracking-[0.18em] text-amber uppercase">
          Haría falta algo más para medirlo
        </p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {manual.map((indicator) => (
            <li
              key={indicator.name}
              className="flex flex-col rounded-2xl border border-dashed border-amber/45 bg-cream p-5 sm:p-6"
            >
              <h3 className="text-base font-semibold text-forest">
                {indicator.name}
              </h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink">
                {indicator.question}
              </p>
              <p className="mt-4 border-t border-amber/25 pt-3 text-sm leading-relaxed text-muted">
                {indicator.source}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
