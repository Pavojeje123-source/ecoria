import { STAGES } from "@/lib/demo/types";
import { STAGE_LABELS } from "@/lib/demo/labels";
import type { Batch } from "@/lib/demo/types";
import { isRejected } from "@/lib/demo/rules";

/**
 * Indicador compacto de avance.
 *
 * Cinco segmentos, uno por etapa. Representa hasta dónde llegó el lote, no una
 * cantidad: no hay nada que sumar aquí.
 */
export function StageProgress({
  batch,
  withLabels = false,
}: {
  batch: Batch;
  withLabels?: boolean;
}) {
  const rejected = isRejected(batch);

  return (
    <div>
      <div className="flex items-center gap-1.5" role="presentation">
        {STAGES.map((stage) => {
          const status = batch.stages[stage].status;
          const tone =
            status === "confirmado"
              ? "bg-green"
              : status === "registrado"
                ? "bg-sage"
                : rejected
                  ? "bg-amber/25"
                  : "bg-forest/10";
          return (
            <span
              key={stage}
              className={`h-1.5 flex-1 rounded-full ${tone}`}
            />
          );
        })}
      </div>

      {withLabels ? (
        <div className="mt-2 hidden justify-between sm:flex">
          {STAGES.map((stage) => (
            <span
              key={stage}
              className={`font-mono text-[0.5625rem] tracking-[0.08em] uppercase ${
                batch.stages[stage].status === "pendiente"
                  ? "text-muted/50"
                  : "text-forest"
              }`}
            >
              {STAGE_LABELS[stage]}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
