import type { ComponentType } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Section } from "@/components/ui/Section";
import {
  IconConnect,
  IconSeparate,
  IconTransform,
} from "@/components/visuals/icons";

type Stage = {
  step: string;
  name: string;
  description: string;
  Icon: ComponentType<{ className?: string }>;
};

const STAGES: readonly Stage[] = [
  {
    step: "Etapa 1",
    name: "Separar",
    description:
      "Facilitar que los residuos orgánicos puedan identificarse y separarse desde el lugar donde se generan.",
    Icon: IconSeparate,
  },
  {
    step: "Etapa 2",
    name: "Conectar",
    description:
      "Buscar una conexión entre quienes generan los materiales y quienes cuentan con posibilidades reales de recibirlos.",
    Icon: IconConnect,
  },
  {
    step: "Etapa 3",
    name: "Aprovechar",
    description:
      "Promover que los residuos separados puedan dirigirse hacia procesos de aprovechamiento adecuados.",
    Icon: IconTransform,
  },
];

export function ProposalSection() {
  return (
    <Section id="propuesta" tone="white" aria-labelledby="propuesta-titulo">
      <div className="max-w-3xl">
        <Eyebrow>Nuestra propuesta</Eyebrow>
        <h2
          id="propuesta-titulo"
          className="mt-6 text-[1.875rem] leading-[1.12] font-semibold tracking-[-0.02em] text-forest text-balance sm:text-4xl lg:text-[2.625rem]"
        >
          De separar a transformar. Un proceso con{" "}
          <span className="font-display font-normal italic text-green">
            propósito
          </span>
          .
        </h2>
        <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">
          ECORIA se organiza alrededor de tres momentos. Cada uno responde a una
          pregunta distinta: cómo separar sin complicar la jornada, con quién
          conectar lo separado y qué destino puede darle valor.
        </p>
      </div>

      {/* Etapas conectadas */}
      <div id="como-funciona" className="relative mt-14 scroll-mt-28 lg:mt-20">
        {/* Hilo que une las etapas en escritorio */}
        <div
          aria-hidden="true"
          className="absolute inset-x-[16%] top-[3.25rem] hidden h-px bg-gradient-to-r from-sage/10 via-sage/60 to-sage/10 lg:block"
        />

        <ol className="relative grid gap-10 lg:grid-cols-3 lg:gap-8">
          {STAGES.map(({ step, name, description, Icon }, index) => (
            <li
              key={name}
              className={`relative flex flex-col items-start ${
                index < STAGES.length - 1
                  ? "after:absolute after:-bottom-[1.75rem] after:left-[1.6875rem] after:h-7 after:w-px after:bg-sage/40 lg:after:hidden"
                  : ""
              }`}
            >
              <span className="relative z-10 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-forest/10 bg-cream text-green shadow-[0_2px_10px_-6px_rgba(18,61,42,0.4)]">
                <Icon className="h-6 w-6" />
              </span>

              <p className="mt-6 font-mono text-[0.6875rem] tracking-[0.18em] text-muted uppercase">
                {step}
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-[-0.01em] text-forest">
                {name}
              </h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted sm:text-base">
                {description}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* Aclaración honesta sobre el alcance actual */}
      <p className="mt-14 flex max-w-3xl flex-col gap-2 rounded-2xl border border-forest/10 bg-cream p-5 text-sm leading-relaxed text-muted sm:flex-row sm:items-start sm:gap-4 sm:p-6">
        <span className="font-mono text-[0.6875rem] tracking-[0.16em] whitespace-nowrap text-green uppercase sm:mt-0.5">
          Nota
        </span>
        <span>
          Estas tres etapas describen nuestra propuesta, no un servicio en
          funcionamiento. Actualmente investigamos cómo implementarlas
          correctamente en el contexto local, qué receptores existen realmente y
          bajo qué condiciones sería viable.
        </span>
      </p>
    </Section>
  );
}
