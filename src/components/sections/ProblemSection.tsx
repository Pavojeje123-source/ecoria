import { Eyebrow } from "@/components/ui/Eyebrow";
import { Section } from "@/components/ui/Section";
import {
  LostOpportunityVisual,
  MixedWasteVisual,
} from "@/components/visuals/ProblemVisuals";

export function ProblemSection() {
  return (
    <Section id="problema" tone="white" aria-labelledby="problema-titulo">
      <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div>
          <Eyebrow>El problema</Eyebrow>
          <h2
            id="problema-titulo"
            className="mt-6 text-[1.875rem] leading-[1.12] font-semibold tracking-[-0.02em] text-forest text-balance sm:text-4xl lg:text-[2.625rem]"
          >
            Un recurso que estamos{" "}
            <span className="font-display font-normal italic text-amber">
              perdiendo
            </span>{" "}
            antes de aprovecharlo.
          </h2>
        </div>

        <div className="flex flex-col justify-end gap-5">
          <p className="text-base leading-relaxed text-muted sm:text-lg">
            Los residuos orgánicos forman parte importante de los desechos que
            generamos diariamente. Cuando se mezclan con materiales secos, se
            dificulta su recuperación y se pierde la oportunidad de darles un
            aprovechamiento adecuado.
          </p>
          <p className="rounded-xl border border-forest/10 bg-cream px-4 py-3.5 font-mono text-[0.6875rem] leading-relaxed tracking-[0.04em] text-forest/80">
            DESAFÍO QUE ABORDAMOS — Los residuos orgánicos se mezclan con los
            residuos secos y se pierden como recurso.
          </p>
        </div>
      </div>

      {/* Composición de contraste */}
      <div className="mt-14 grid gap-5 lg:mt-20 lg:grid-cols-2 lg:gap-6">
        <article className="group relative overflow-hidden rounded-2xl border border-forest/10 bg-cream p-6 transition-shadow duration-300 hover:shadow-[0_24px_48px_-32px_rgba(18,61,42,0.35)] sm:p-8">
          <p className="font-mono text-[0.6875rem] tracking-[0.18em] text-muted uppercase">
            01 · Residuos mezclados
          </p>
          <h3 className="mt-3 text-xl font-semibold text-forest sm:text-2xl">
            Materiales orgánicos junto con otros residuos
          </h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">
            Restos de frutas y verduras terminan en la misma bolsa que plásticos,
            papeles y envoltorios. A partir de ese momento, distinguir lo
            aprovechable deja de ser sencillo.
          </p>
          <MixedWasteVisual className="mt-8 h-auto w-full max-w-md" />
        </article>

        <article className="group relative overflow-hidden rounded-2xl border border-dashed border-amber/40 bg-white p-6 transition-shadow duration-300 hover:shadow-[0_24px_48px_-32px_rgba(233,154,69,0.4)] sm:p-8">
          <p className="font-mono text-[0.6875rem] tracking-[0.18em] text-amber uppercase">
            02 · Oportunidad perdida
          </p>
          <h3 className="mt-3 text-xl font-semibold text-forest sm:text-2xl">
            Dificultad para separar, recuperar y aprovechar
          </h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">
            Lo que podría volver a la tierra como recurso se convierte en algo
            que solo queda por descartar. No se pierde únicamente material:
            también se pierde una oportunidad.
          </p>
          <LostOpportunityVisual className="mt-8 h-auto w-full max-w-md" />
        </article>
      </div>
    </Section>
  );
}
