import { Eyebrow } from "@/components/ui/Eyebrow";
import { Section } from "@/components/ui/Section";
import { AI_POSITION } from "@/content/evidence";

const ROWS: readonly { label: string; value: string }[] = [
  { label: "Qué hay hoy", value: AI_POSITION.today },
  { label: "Qué se propone", value: AI_POSITION.proposal },
  { label: "Qué datos usaría", value: AI_POSITION.dataItWouldUse },
  { label: "Qué no haría nunca", value: AI_POSITION.whatItWouldNotDo },
  { label: "Contra qué se compara", value: AI_POSITION.baseline },
];

/**
 * Postura pública sobre inteligencia artificial.
 *
 * Se publica porque callarlo deja que alguien suponga que hay un modelo donde
 * no hay nada. Empieza por la frase menos cómoda: hoy no hay IA.
 */
export function AiSection() {
  return (
    <Section id="ia" tone="forest" aria-labelledby="ia-titulo">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <Eyebrow tone="light">Inteligencia artificial</Eyebrow>
          <h2
            id="ia-titulo"
            className="mt-6 text-[1.875rem] leading-[1.12] font-semibold tracking-[-0.02em] text-white text-balance sm:text-4xl"
          >
            Hoy ECORIA{" "}
            <span className="font-display font-normal italic text-amber">
              no tiene IA
            </span>
            . Y lo decimos primero.
          </h2>
        </div>
        <div className="flex flex-col justify-end">
          <p className="text-base leading-relaxed text-mint/80 sm:text-lg">
            Hay una propuesta, está evaluada y tiene condiciones escritas. Lo
            que no hay es un modelo funcionando, así que no se presenta como si
            lo hubiera.
          </p>
        </div>
      </div>

      <dl className="mt-14 flex flex-col gap-px overflow-hidden rounded-2xl border border-sage/25 bg-sage/20 lg:mt-20">
        {ROWS.map((row) => (
          <div
            key={row.label}
            className="grid gap-2 bg-forest p-6 sm:p-7 lg:grid-cols-[14rem_1fr] lg:gap-10"
          >
            <dt className="font-mono text-[0.625rem] tracking-[0.14em] text-sage uppercase lg:pt-1">
              {row.label}
            </dt>
            <dd className="text-sm leading-relaxed text-mint/90 sm:text-base">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-6 rounded-2xl border border-amber/40 bg-amber/10 px-5 py-4 text-sm leading-relaxed text-amber sm:text-base">
        {AI_POSITION.condition}
      </p>
    </Section>
  );
}
