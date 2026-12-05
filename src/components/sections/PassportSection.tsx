import { ActionLink } from "@/components/ui/ActionLink";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Section } from "@/components/ui/Section";
import { DEMO_ROUTE } from "@/content/navigation";
import {
  IconArrowRight,
  IconCheck,
  IconClock,
  IconPassport,
} from "@/components/visuals/icons";

/** Los cinco estados que la propuesta quiere poder distinguir. */
const STATES: readonly {
  name: string;
  detail: string;
  state: "confirmado" | "registrado" | "pendiente";
}[] = [
  {
    name: "Generado",
    detail: "Anotado por el comerciante",
    state: "registrado",
  },
  {
    name: "Separado",
    detail: "Declarado por quien lo apartó",
    state: "registrado",
  },
  {
    name: "Entregado",
    detail: "Confirmado por la recolección",
    state: "confirmado",
  },
  {
    name: "Recibido",
    detail: "Confirmado por quien lo recibe, con la cantidad real",
    state: "confirmado",
  },
  {
    name: "Aprovechado",
    detail: "Requiere confirmación explícita y un destino declarado",
    state: "pendiente",
  },
];

export function PassportSection() {
  return (
    <Section id="pasaporte" tone="mint" aria-labelledby="pasaporte-titulo">
      <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div>
          <Eyebrow>Nuestra propuesta diferenciadora</Eyebrow>
          <h2
            id="pasaporte-titulo"
            className="mt-6 text-[1.875rem] leading-[1.12] font-semibold tracking-[-0.02em] text-forest text-balance sm:text-4xl lg:text-[2.625rem]"
          >
            Cada residuo tiene una historia que podemos{" "}
            <span className="font-display font-normal italic text-green">
              seguir
            </span>
            .
          </h2>
          <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">
            ECORIA no quiere ser una aplicación que indica dónde botar la
            basura. Lo que exploramos es una trazabilidad verificable: poder
            distinguir un residuo que alguien anotó de uno que realmente llegó
            a un destino de aprovechamiento.
          </p>
          <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
            Son dos cosas muy distintas, y casi siempre se cuentan como si
            fueran la misma.{" "}
            <strong className="font-medium text-forest">
              Un residuo recogido no es un residuo aprovechado.
            </strong>
          </p>

          <div className="mt-9">
            <ActionLink href={DEMO_ROUTE}>
              Explorar demostración
              <IconArrowRight className="h-4 w-4" />
            </ActionLink>
            <p className="mt-3 font-mono text-[0.625rem] tracking-[0.12em] text-muted uppercase">
              Prototipo interactivo · datos de demostración
            </p>
          </div>
        </div>

        {/* Vista previa de los cinco estados */}
        <div className="overflow-hidden rounded-3xl border border-forest/10 bg-white">
          <div className="flex items-center gap-2.5 border-b border-forest/8 bg-cream px-5 py-4">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-mint">
              <IconPassport className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
                Pasaporte del residuo
              </p>
              <p className="font-mono text-sm tracking-[0.06em] text-forest">
                ECO-DEMO-0001
              </p>
            </div>
          </div>

          <ul className="flex flex-col">
            {STATES.map((item, index) => {
              const confirmed = item.state === "confirmado";
              const pending = item.state === "pendiente";
              return (
                <li
                  key={item.name}
                  className={`flex items-start gap-3.5 px-5 py-3.5 ${
                    index < STATES.length - 1
                      ? "border-b border-forest/6"
                      : "bg-cream"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
                      confirmed
                        ? "border-green bg-green text-white"
                        : pending
                          ? "border-dashed border-forest/25 bg-white text-muted/60"
                          : "border-sage bg-mint text-forest"
                    }`}
                  >
                    {confirmed ? (
                      <IconCheck className="h-3.5 w-3.5" />
                    ) : pending ? (
                      <IconClock className="h-3.5 w-3.5" />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-green" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`font-mono text-[0.6875rem] tracking-[0.14em] uppercase ${
                        pending ? "text-muted/70" : "text-forest"
                      }`}
                    >
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-sm leading-snug text-muted">
                      {item.detail}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          <p className="border-t border-forest/8 px-5 py-4 text-xs leading-relaxed text-muted">
            Las etapas describen el recorrido de un mismo lote. No son
            cantidades distintas de residuo y nunca se suman entre sí.
          </p>
        </div>
      </div>
    </Section>
  );
}
