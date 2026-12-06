import { Eyebrow } from "@/components/ui/Eyebrow";
import { Section } from "@/components/ui/Section";
import { ALTERNATIVES, CORE_DIFFERENCE } from "@/content/evidence";

/**
 * Qué ya existe y en qué nos diferenciamos.
 *
 * Las alternativas se describen por categoría y nunca por nombre propio:
 * afirmar qué hace o no hace un producto concreto exigiría haberlo probado, y
 * no lo hemos hecho. La diferencia se escribe desde lo que percibe la persona,
 * no desde la arquitectura.
 */
export function CompetitionSection() {
  return (
    <Section id="competencia" tone="white" aria-labelledby="competencia-titulo">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <Eyebrow>Qué ya existe</Eyebrow>
          <h2
            id="competencia-titulo"
            className="mt-6 text-[1.875rem] leading-[1.12] font-semibold tracking-[-0.02em] text-forest text-balance sm:text-4xl"
          >
            No somos la primera idea sobre{" "}
            <span className="font-display font-normal italic text-amber">
              residuos
            </span>
            . Somos una distinta.
          </h2>
        </div>
        <div className="flex flex-col justify-end">
          <p className="rounded-2xl border border-green/25 bg-mint/40 px-5 py-4 text-base leading-relaxed text-forest sm:text-lg">
            {CORE_DIFFERENCE}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Las alternativas de abajo se describen por categoría y no por
            nombre. Decir qué hace o deja de hacer un producto concreto exigiría
            haberlo probado, y no lo hemos hecho.
          </p>
        </div>
      </div>

      <ul className="mt-14 flex flex-col gap-4 lg:mt-20">
        {ALTERNATIVES.map((alt) => (
          <li
            key={alt.category}
            className="grid gap-5 rounded-2xl border border-forest/10 bg-cream p-6 sm:p-7 lg:grid-cols-[1fr_1fr_1.2fr] lg:items-start lg:gap-8"
          >
            <h3 className="text-base font-semibold text-forest sm:text-lg">
              {alt.category}
            </h3>
            <p className="text-sm leading-relaxed text-muted">
              {alt.whatItDoes}
            </p>
            <div className="border-t border-amber/30 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <p className="font-mono text-[0.5625rem] tracking-[0.14em] text-amber uppercase">
                Lo que nota la persona
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                {alt.difference}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
