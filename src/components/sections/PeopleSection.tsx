import type { ComponentType } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ProvenanceTag } from "@/components/ui/ProvenanceTag";
import { Section } from "@/components/ui/Section";
import {
  IconAdmin,
  IconCollection,
  IconMerchant,
  IconReceiver,
} from "@/components/visuals/icons";
import { FANI } from "@/content/evidence";

type Profile = {
  code: string;
  name: string;
  description: string;
  Icon: ComponentType<{ className?: string }>;
};

const PROFILES: readonly Profile[] = [
  {
    code: "01",
    name: "Comerciantes",
    description:
      "Generan residuos durante su actividad comercial y necesitan alternativas prácticas que se adapten a su jornada de trabajo.",
    Icon: IconMerchant,
  },
  {
    code: "02",
    name: "Personal de limpieza y recolección",
    description:
      "Participa en el manejo de los residuos y puede enfrentar dificultades cuando los materiales llegan mezclados.",
    Icon: IconCollection,
  },
  {
    code: "03",
    name: "Administradores del mercado",
    description:
      "Necesitan comprender cómo se gestionan los residuos y qué oportunidades existen para mejorar ese proceso.",
    Icon: IconAdmin,
  },
  {
    code: "04",
    name: "Posibles receptores",
    description:
      "Personas u organizaciones que podrían aprovechar materiales separados si cuentan con las condiciones necesarias.",
    Icon: IconReceiver,
  },
];

/** Preguntas que seguimos investigando. No asumimos las respuestas. */
const OPEN_QUESTIONS: readonly string[] = [
  "¿Por qué no se separan los residuos durante la jornada?",
  "¿Existen recipientes diferenciados disponibles?",
  "¿Hay tiempo y espacio suficientes para separar?",
  "¿El personal de recolección mantiene la separación?",
  "¿Existe hoy un destino real para lo orgánico separado?",
];

export function PeopleSection() {
  return (
    <Section id="personas" tone="cream" aria-labelledby="personas-titulo">
      <div className="max-w-3xl">
        <Eyebrow>Las personas detrás del problema</Eyebrow>
        <h2
          id="personas-titulo"
          className="mt-6 text-[1.875rem] leading-[1.12] font-semibold tracking-[-0.02em] text-forest text-balance sm:text-4xl lg:text-[2.625rem]"
        >
          El cambio comienza{" "}
          <span className="font-display font-normal italic text-green">
            entendiendo
          </span>{" "}
          a las personas.
        </h2>
        <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">
          Antes de construir una herramienta queremos comprender a quienes
          convivirán con ella. Estos son los perfiles que estamos escuchando en
          el Mercado Campesino.
        </p>
      </div>

      <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:gap-6">
        {PROFILES.map(({ code, name, description, Icon }) => (
          <li key={code}>
            <article className="group flex h-full flex-col rounded-2xl border border-forest/10 bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-green/30 hover:shadow-[0_24px_48px_-32px_rgba(18,61,42,0.4)] sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-forest/8 bg-mint/50 text-green transition-colors duration-300 group-hover:bg-mint group-hover:text-forest">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="font-mono text-[0.6875rem] tracking-[0.16em] text-muted/70">
                  {code}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-forest sm:text-xl">
                {name}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                {description}
              </p>
            </article>
          </li>
        ))}
      </ul>

      {/* El testimonio de Doña Fani: una conversación real, sin adornos */}
      <figure className="mt-12 overflow-hidden rounded-2xl border border-green/25 bg-white lg:mt-16">
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.4fr_1fr] lg:gap-12 lg:p-10">
          <div>
            <p className="font-mono text-[0.6875rem] tracking-[0.18em] text-green uppercase">
              La única persona del mercado con la que hemos hablado
            </p>
            <blockquote className="mt-5">
              <p className="font-display text-xl leading-[1.4] text-forest italic sm:text-2xl lg:text-[1.75rem]">
                {FANI.account}
              </p>
            </blockquote>
            <figcaption className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-base font-medium text-forest">
                {FANI.name}
              </span>
              <span aria-hidden="true" className="h-px w-5 bg-sage/60" />
              <span className="text-sm text-muted">{FANI.role}</span>
            </figcaption>
            {/*
              Parafraseado y marcado como tal: no se presenta entre comillas
              porque no tenemos una cita literal, y ponerle palabras exactas a
              una persona que existe sería inventarlas.
            */}
            <ProvenanceTag provenance={FANI.provenance} className="mt-5" />
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              {FANI.provenance.detail}
            </p>
          </div>

          <div className="lg:border-l lg:border-forest/10 lg:pl-10">
            <p className="font-mono text-[0.6875rem] tracking-[0.18em] text-muted uppercase">
              Lo que esto permite afirmar
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ink">
              {FANI.supports}
            </p>

            <p className="mt-7 font-mono text-[0.6875rem] tracking-[0.18em] text-muted uppercase">
              Lo que sigue sin saberse
            </p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {FANI.stillUnknown.map((item) => (
                <li
                  key={item}
                  className="flex gap-2.5 text-sm leading-relaxed text-muted"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.4375rem] inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-amber"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </figure>

      {/* Transparencia sobre el estado real de la investigación */}
      <div className="mt-6 grid gap-6 rounded-2xl border border-forest/10 bg-white/60 p-6 sm:p-8 lg:grid-cols-[1fr_1.3fr] lg:gap-10">
        <div>
          <p className="font-mono text-[0.6875rem] tracking-[0.18em] text-green uppercase">
            Estado de la investigación
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Una persona no es una muestra. Lo de Doña Fani es un indicio
            valioso,{" "}
            <strong className="font-medium text-forest">
              no una conclusión
            </strong>
            , y ninguno de estos perfiles utiliza ECORIA todavía. Seguimos
            validando las causas con más personas antes de dar por buena
            cualquier solución.
          </p>
        </div>
        <div>
          <p className="font-mono text-[0.6875rem] tracking-[0.18em] text-green uppercase">
            Preguntas abiertas
          </p>
          <ul className="mt-4 flex flex-col gap-2.5">
            {OPEN_QUESTIONS.map((question) => (
              <li
                key={question}
                className="flex gap-3 text-sm leading-relaxed text-muted"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full border border-sage"
                />
                {question}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
