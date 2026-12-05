import { ActionLink } from "@/components/ui/ActionLink";
import { EcoriaMark } from "@/components/brand/EcoriaMark";
import { IconArrowRight } from "@/components/visuals/icons";
import { PRIMARY_CTA } from "@/content/navigation";

export function FinalCta() {
  return (
    <section
      id="explorar"
      aria-labelledby="explorar-titulo"
      className="scroll-mt-24 bg-cream pb-20 sm:pb-24 lg:pb-28"
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-forest px-6 py-16 sm:px-12 sm:py-20 lg:px-16">
          {/* Textura de fondo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#DCEFE2_1px,transparent_1px)] [background-size:24px_24px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -bottom-28 h-80 w-80 rounded-full bg-green/30 blur-3xl"
          />

          <div className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
            <div className="max-w-2xl">
              <EcoriaMark tone="light" className="h-10 w-10" />
              <h2
                id="explorar-titulo"
                className="mt-7 text-[1.875rem] leading-[1.12] font-semibold tracking-[-0.02em] text-white text-balance sm:text-4xl lg:text-[2.75rem]"
              >
                El futuro de los residuos puede{" "}
                <span className="font-display font-normal italic text-sage">
                  comenzar aquí
                </span>
                .
              </h2>
              <p className="mt-6 text-base leading-relaxed text-mint/80 sm:text-lg">
                Conoce nuestra propuesta y acompáñanos en el desarrollo de una
                nueva forma de entender los residuos orgánicos.
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-start gap-4">
              <ActionLink href={PRIMARY_CTA.href} variant="inverse">
                {PRIMARY_CTA.label}
                <IconArrowRight className="h-4 w-4" />
              </ActionLink>
              <p className="font-mono text-[0.625rem] tracking-[0.14em] text-mint/50 uppercase">
                De residuo a recurso
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
