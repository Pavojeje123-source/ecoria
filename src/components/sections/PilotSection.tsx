import { Eyebrow } from "@/components/ui/Eyebrow";
import { Section } from "@/components/ui/Section";
import { PilotVisual } from "@/components/visuals/PilotVisual";
import { IconPin } from "@/components/visuals/icons";

const PILOT_DATA: readonly { label: string; value: string }[] = [
  { label: "Ubicación", value: "Tarija, Bolivia" },
  { label: "Estado", value: "Caso piloto en desarrollo" },
  { label: "Enfoque", value: "Residuos orgánicos" },
  { label: "Etapa", value: "Investigación con personas" },
];

export function PilotSection() {
  return (
    <Section id="piloto" tone="forest" aria-labelledby="piloto-titulo">
      <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <Eyebrow tone="light">Nuestro primer escenario</Eyebrow>
          <h2
            id="piloto-titulo"
            className="mt-6 text-[1.875rem] leading-[1.12] font-semibold tracking-[-0.02em] text-white text-balance sm:text-4xl lg:text-[2.625rem]"
          >
            Empezamos en el corazón comercial de{" "}
            <span className="font-display font-normal italic text-sage">
              Tarija
            </span>
            .
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-mint/80 sm:text-lg">
            El Mercado Campesino es nuestro primer escenario de investigación y
            desarrollo. Queremos comprender cómo se generan, separan y gestionan
            los residuos orgánicos para construir una solución que responda a las
            necesidades reales de sus comerciantes.
          </p>

          {/* Ficha del caso piloto */}
          <div className="mt-10 max-w-md overflow-hidden rounded-2xl border border-sage/25 bg-white/[0.04] backdrop-blur-sm">
            <div className="flex items-center gap-3 border-b border-sage/20 px-5 py-4">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sage/15 text-sage">
                <IconPin className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold tracking-[0.04em] text-white">
                  Mercado Campesino
                </p>
                <p className="font-mono text-[0.625rem] tracking-[0.16em] text-sage uppercase">
                  Escenario piloto
                </p>
              </div>
            </div>
            <dl className="divide-y divide-sage/12">
              {PILOT_DATA.map(({ label, value }) => (
                <div
                  key={label}
                  className="flex items-baseline justify-between gap-4 px-5 py-3"
                >
                  <dt className="font-mono text-[0.625rem] tracking-[0.16em] text-mint/55 uppercase">
                    {label}
                  </dt>
                  <dd className="text-right text-sm text-mint">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <figure className="mx-auto w-full max-w-sm lg:max-w-none">
          <PilotVisual className="h-auto w-full" />
          <figcaption className="mt-4 text-center font-mono text-[0.625rem] leading-relaxed tracking-[0.1em] text-mint/50 uppercase">
            Esquema referencial del área de estudio.
            <br className="hidden sm:block" /> No representa una ubicación
            cartográfica real.
          </figcaption>
        </figure>
      </div>
    </Section>
  );
}
