import type { ComponentType } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Section } from "@/components/ui/Section";
import {
  IconAdmin,
  IconCollection,
  IconMerchant,
  IconReceiver,
} from "@/components/visuals/icons";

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

      {/* Transparencia sobre el estado real de la investigación */}
      <div className="mt-10 grid gap-6 rounded-2xl border border-forest/10 bg-white/60 p-6 sm:p-8 lg:grid-cols-[1fr_1.3fr] lg:gap-10">
        <div>
          <p className="font-mono text-[0.6875rem] tracking-[0.18em] text-green uppercase">
            Estado de la investigación
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Hemos conversado con una comerciante del mercado, que nos describió
            cómo muchos residuos se dejan mezclados en bolsas esperando al
            camión recolector. Es un primer indicio valioso,{" "}
            <strong className="font-medium text-forest">
              no una conclusión
            </strong>
            . Ninguno de estos perfiles utiliza ECORIA todavía: seguimos
            validando las causas con más personas.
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
