"use client";

import { useDemo } from "./DemoContext";
import { BatchCard } from "./BatchCard";
import { RegisterBatchForm } from "./RegisterBatchForm";
import { DEMO_ACTORS } from "@/lib/demo/seed";

/**
 * Panel del comerciante.
 *
 * Pensado para usarse de pie, con una mano y en medio de la jornada: una sola
 * pantalla, tres decisiones y un botón grande.
 */
export function MerchantPanel({
  onOpenPassport,
}: {
  onOpenPassport: (batchId: string) => void;
}) {
  const { state } = useDemo();

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start lg:gap-8">
      <div className="lg:sticky lg:top-40">
        <RegisterBatchForm onRegistered={onOpenPassport} />
        <p className="mt-4 flex gap-3 rounded-xl border border-forest/10 bg-cream px-4 py-3 text-xs leading-relaxed text-muted">
          <span className="font-mono tracking-[0.1em] whitespace-nowrap text-green uppercase">
            Quién
          </span>
          <span>
            Esta demostración actúa siempre como{" "}
            <span className="text-forest">{DEMO_ACTORS.comerciante}</span>, un
            actor ficticio. No se pide ni se guarda ningún dato personal.
          </span>
        </p>
      </div>

      <section aria-labelledby="lotes-titulo">
        <div className="flex items-baseline justify-between gap-3">
          <h2
            id="lotes-titulo"
            className="text-lg font-semibold text-forest sm:text-xl"
          >
            Lotes de la demostración
          </h2>
          <p className="font-mono text-[0.625rem] tracking-[0.12em] text-muted uppercase">
            {state.batches.length}{" "}
            {state.batches.length === 1 ? "lote" : "lotes"}
          </p>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Cada tarjeta muestra hasta dónde llegó el lote. Los segmentos indican
          etapas alcanzadas, no cantidades.
        </p>

        <div className="mt-5 flex flex-col gap-4">
          {state.batches.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-forest/15 bg-white px-5 py-10 text-center text-sm text-muted">
              Todavía no hay lotes en la demostración. Registra uno con el
              formulario.
            </p>
          ) : (
            state.batches.map((batch) => (
              <BatchCard
                key={batch.id}
                batch={batch}
                onOpenPassport={onOpenPassport}
              />
            ))
          )}
        </div>
      </section>
    </div>
  );
}
