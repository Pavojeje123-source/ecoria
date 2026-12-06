import { PROVENANCE_LABELS, type Provenance } from "@/content/evidence";

/**
 * Etiqueta de procedencia de un dato.
 *
 * Cada estado tiene su propio color porque la diferencia tiene que verse de
 * lejos. Un dato citado sin verificar y un dato comprobado por el equipo no
 * deben parecer lo mismo en una diapositiva, y menos si alguien del jurado
 * conoce la fuente mejor que nosotros.
 */
const toneClass: Record<Provenance["kind"], string> = {
  verificado: "border-green/40 bg-green/10 text-forest",
  citado: "border-amber/50 bg-amber/12 text-[#8a5416]",
  estimacion: "border-sage/50 bg-sage/12 text-forest",
  "sin-datos": "border-muted/35 bg-muted/8 text-muted",
};

export function ProvenanceTag({
  provenance,
  className,
}: {
  provenance: Provenance;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.5625rem] tracking-[0.1em] uppercase ${toneClass[provenance.kind]} ${className ?? ""}`}
    >
      <span
        aria-hidden="true"
        className="inline-block h-1 w-1 shrink-0 rounded-full bg-current"
      />
      {PROVENANCE_LABELS[provenance.kind]}
      {provenance.kind === "citado" ? `: ${provenance.source}` : null}
    </span>
  );
}

/** La etiqueta con su explicación debajo. Para cuando hay sitio para el detalle. */
export function ProvenanceNote({
  provenance,
  className,
}: {
  provenance: Provenance;
  className?: string;
}) {
  return (
    <div className={className}>
      <ProvenanceTag provenance={provenance} />
      <p className="mt-2.5 text-sm leading-relaxed text-muted">
        {provenance.detail}
      </p>
    </div>
  );
}
