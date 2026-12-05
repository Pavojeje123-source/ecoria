import { ActionLink } from "@/components/ui/ActionLink";
import { CycleIllustration } from "@/components/visuals/CycleIllustration";
import { IconArrowDown, IconArrowRight } from "@/components/visuals/icons";

export function Hero() {
  return (
    <section id="inicio" className="relative scroll-mt-24 overflow-hidden">
      {/* Capas decorativas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid opacity-50 [mask-image:radial-gradient(70%_60%_at_50%_30%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-32 h-[36rem] w-[36rem] rounded-full bg-mint/50 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-6xl px-5 pt-16 pb-20 sm:px-8 sm:pt-20 lg:pt-24 lg:pb-28">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
          {/* Columna de contenido */}
          <div className="animate-rise">
            <p className="inline-flex items-center gap-2.5 rounded-full border border-forest/12 bg-white/70 py-2 pr-4 pl-3 font-mono text-[0.625rem] tracking-[0.14em] text-forest uppercase backdrop-blur-sm sm:text-[0.6875rem]">
              <span
                aria-hidden="true"
                className="relative flex h-1.5 w-1.5 shrink-0"
              >
                <span className="animate-breathe absolute inline-flex h-full w-full rounded-full bg-amber" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber" />
              </span>
              Proyecto piloto en desarrollo · Tarija, Bolivia
            </p>

            <h1 className="mt-7 text-[2.125rem] leading-[1.06] font-semibold tracking-[-0.025em] text-forest text-balance sm:text-5xl lg:text-[3.375rem]">
              Los residuos no son el final.
              <br />
              <span className="text-green">
                Pueden ser{" "}
                <span className="font-display font-normal italic">
                  el comienzo
                </span>
                .
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              ECORIA busca transformar la manera en que gestionamos los residuos
              orgánicos, facilitando su separación y conectando a las personas
              con nuevas oportunidades de aprovechamiento.
            </p>

            <p className="mt-6 max-w-lg border-l-2 border-sage/50 pl-4 text-sm leading-relaxed text-forest/85 sm:text-base">
              Comenzamos escuchando a quienes viven el problema todos los días.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ActionLink href="#propuesta">
                Conoce nuestra propuesta
                <IconArrowRight className="h-4 w-4" />
              </ActionLink>
              <ActionLink href="#problema" variant="secondary">
                Descubre el problema
                <IconArrowDown className="h-4 w-4" />
              </ActionLink>
            </div>
          </div>

          {/* Ilustración */}
          <div className="animate-rise relative mx-auto w-full max-w-md [animation-delay:120ms] lg:max-w-none">
            <CycleIllustration className="h-auto w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
