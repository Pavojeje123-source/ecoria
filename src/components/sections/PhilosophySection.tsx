import type { ComponentType } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Section } from "@/components/ui/Section";
import {
  IconPeople,
  IconPurpose,
  IconResponsible,
} from "@/components/visuals/icons";

type Principle = {
  name: string;
  description: string;
  Icon: ComponentType<{ className?: string }>;
};

const PRINCIPLES: readonly Principle[] = [
  {
    name: "Personas primero",
    description:
      "Escuchamos antes de proponer. Si una idea no funciona en la jornada real de alguien, no funciona.",
    Icon: IconPeople,
  },
  {
    name: "Tecnología con propósito",
    description:
      "Construimos solo lo que resuelve algo concreto. La herramienta es el medio, nunca el objetivo.",
    Icon: IconPurpose,
  },
  {
    name: "Aprovechamiento responsable",
    description:
      "Lo que se separa debe tener un destino real y verificable, no una promesa sin seguimiento.",
    Icon: IconResponsible,
  },
];

export function PhilosophySection() {
  return (
    <Section id="proposito" tone="cream" aria-labelledby="proposito-titulo">
      <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div>
          <Eyebrow>Nuestra filosofía</Eyebrow>
          <h2
            id="proposito-titulo"
            className="mt-6 text-[1.875rem] leading-[1.12] font-semibold tracking-[-0.02em] text-forest text-balance sm:text-4xl lg:text-[2.75rem]"
          >
            No diseñamos{" "}
            <span className="text-muted/70">para las personas</span>.
            <br />
            Diseñamos{" "}
            <span className="font-display font-normal italic text-green">
              con
            </span>{" "}
            las personas.
          </h2>
          <p className="mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Una solución sostenible comienza escuchando, comprendiendo las
            dificultades y construyendo alternativas que realmente puedan
            funcionar en la vida cotidiana.
          </p>
        </div>

        <ul className="flex flex-col gap-4">
          {PRINCIPLES.map(({ name, description, Icon }) => (
            <li key={name}>
              <article className="group flex gap-5 rounded-2xl border border-forest/10 bg-white p-5 transition-all duration-300 hover:border-green/30 hover:shadow-[0_20px_40px_-32px_rgba(18,61,42,0.45)] sm:p-6">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint/60 text-green transition-colors duration-300 group-hover:bg-forest group-hover:text-mint">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-forest sm:text-lg">
                    {name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {description}
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
