import type { Metadata } from "next";
import { AiSection } from "@/components/project/AiSection";
import { CompetitionSection } from "@/components/project/CompetitionSection";
import { ImpactSection } from "@/components/project/ImpactSection";
import { ViabilitySection } from "@/components/project/ViabilitySection";
import { ActionLink } from "@/components/ui/ActionLink";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Section } from "@/components/ui/Section";
import { PROJECT_SECTIONS } from "@/content/navigation";

export const metadata: Metadata = {
  title: "El proyecto",
  description:
    "Competencia, viabilidad económica, impacto medible y postura sobre inteligencia artificial de ECORIA, con la procedencia de cada dato.",
  alternates: { canonical: "/proyecto" },
  openGraph: {
    title: "El proyecto · ECORIA",
    description:
      "Competencia, viabilidad, impacto medible y postura sobre IA, con la procedencia de cada dato.",
    url: "/proyecto",
  },
};

/**
 * La página del proyecto.
 *
 * Separada de la portada por una razón concreta: la portada es para quien
 * llega por primera vez y tiene que entender el problema. Esto es para quien
 * ya lo entendió y pregunta «¿y esto se sostiene?». Mezclarlo habría
 * convertido la portada en un expediente.
 *
 * Es completamente estática: no lee cookies ni parámetros, así que se
 * prerenderiza entera.
 */
export default function ProyectoPage() {
  return (
    <>
      <Section id="proyecto" tone="cream" aria-labelledby="proyecto-titulo">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div>
            <Eyebrow>El proyecto</Eyebrow>
            <h1
              id="proyecto-titulo"
              className="mt-6 text-[2.125rem] leading-[1.08] font-semibold tracking-[-0.025em] text-forest text-balance sm:text-5xl lg:text-[3.25rem]"
            >
              Las preguntas{" "}
              <span className="font-display font-normal italic text-amber">
                incómodas
              </span>
              , contestadas aquí.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Qué alternativas ya existen, qué cuesta sostener esto, cómo se
              mediría el impacto y qué pasa con la inteligencia artificial.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ActionLink href="/demo">Ver la demostración</ActionLink>
              <ActionLink href="/#problema" variant="secondary">
                Volver al problema
              </ActionLink>
            </div>
          </div>

          {/*
            La advertencia va arriba y no en una nota al pie. Si alguien va a
            citar algo de esta página, tiene que saber antes de leerla que la
            procedencia está marcada dato por dato.
          */}
          <aside className="self-end rounded-2xl border border-forest/10 bg-white p-6 sm:p-7">
            <p className="font-mono text-[0.6875rem] tracking-[0.18em] text-green uppercase">
              Cómo leer esta página
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Cada dato lleva una etiqueta con su procedencia:{" "}
              <strong className="font-medium text-forest">
                verificado por nosotros
              </strong>
              ,{" "}
              <strong className="font-medium text-forest">
                citado sin verificar
              </strong>{" "}
              o{" "}
              <strong className="font-medium text-forest">sin datos</strong>. No
              es modestia: es que un número sin origen no sirve para decidir
              nada, y preferimos decir «no lo sabemos» antes que rellenarlo.
            </p>
            <nav aria-label="Secciones de esta página" className="mt-6">
              <ul className="flex flex-wrap gap-2">
                {PROJECT_SECTIONS.map((item) => (
                  <li key={item.sectionId}>
                    <a
                      href={`#${item.sectionId}`}
                      className="inline-flex rounded-full border border-forest/15 bg-cream px-3 py-1.5 text-xs font-medium text-forest transition-colors hover:border-green/40 hover:bg-mint/50"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      </Section>

      <CompetitionSection />
      <ViabilitySection />
      <ImpactSection />
      <AiSection />
    </>
  );
}
