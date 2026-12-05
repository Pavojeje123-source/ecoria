import {
  ACTOR_LABELS,
  STAGE_DESCRIPTIONS,
  STAGE_LABELS,
  STATUS_MEANINGS,
} from "@/lib/demo/labels";
import { isRejected, pendingEvidenceFor } from "@/lib/demo/rules";
import { STAGES } from "@/lib/demo/types";
import type { Batch } from "@/lib/demo/types";
import { IconCheck, IconClock } from "@/components/visuals/icons";
import { StatusBadge } from "./StatusBadge";

/**
 * Línea de tiempo del pasaporte.
 *
 * Las cinco etapas se muestran siempre, incluidas las pendientes: ver lo que
 * falta es tan informativo como ver lo que ya pasó. Cada fila deja constancia
 * de quién confirmó, cuándo y qué evidencia sigue pendiente.
 */
export function PassportTimeline({ batch }: { batch: Batch }) {
  const rejected = isRejected(batch);

  return (
    <ol className="flex flex-col">
      {STAGES.map((stage, index) => {
        const record = batch.stages[stage];
        const evidence = pendingEvidenceFor(batch, stage);
        const isLast = index === STAGES.length - 1;
        const done = record.status !== "pendiente";

        const railTone =
          record.status === "confirmado"
            ? "bg-green"
            : record.status === "registrado"
              ? "bg-sage"
              : "bg-forest/12";

        return (
          <li key={stage} className="flex gap-4">
            {/* Riel */}
            <div className="flex w-10 shrink-0 flex-col items-center">
              <span
                aria-hidden="true"
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                  record.status === "confirmado"
                    ? "border-green bg-green text-white"
                    : record.status === "registrado"
                      ? "border-sage bg-mint text-forest"
                      : "border-dashed border-forest/25 bg-white text-muted/60"
                }`}
              >
                {record.status === "confirmado" ? (
                  <IconCheck className="h-4 w-4" />
                ) : record.status === "registrado" ? (
                  <span className="h-2 w-2 rounded-full bg-green" />
                ) : (
                  <IconClock className="h-4 w-4" />
                )}
              </span>
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className={`w-0.5 flex-1 ${done ? railTone : "bg-forest/10"}`}
                />
              ) : null}
            </div>

            {/* Contenido */}
            <div className={`min-w-0 flex-1 ${isLast ? "pb-0" : "pb-7"}`}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h3
                  className={`font-mono text-xs tracking-[0.16em] uppercase ${
                    done ? "text-forest" : "text-muted/70"
                  }`}
                >
                  {STAGE_LABELS[stage]}
                </h3>
                <StatusBadge status={record.status} />
              </div>

              <p
                className={`mt-2 text-sm leading-relaxed ${
                  done ? "text-forest/85" : "text-muted"
                }`}
              >
                {STAGE_DESCRIPTIONS[stage]}
              </p>

              {/* Datos de la etapa */}
              <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
                    Fecha de demostración
                  </dt>
                  <dd className={record.at ? "text-forest" : "text-muted/60"}>
                    {record.at?.label ?? "Sin fecha"}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
                    Responsable de la confirmación
                  </dt>
                  <dd
                    className={
                      record.actorLabel ? "text-forest" : "text-muted/60"
                    }
                  >
                    {record.actorLabel ?? "Nadie todavía"}
                    {record.actorRole ? (
                      <span className="text-muted">
                        {" "}
                        · {ACTOR_LABELS[record.actorRole]}
                      </span>
                    ) : null}
                  </dd>
                </div>
                {record.info ? (
                  <div className="sm:col-span-2">
                    <dt className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
                      Información disponible
                    </dt>
                    <dd className="text-forest">{record.info}</dd>
                  </div>
                ) : null}
                {done ? (
                  <div className="sm:col-span-2">
                    <dt className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
                      Qué respalda este estado
                    </dt>
                    <dd className="text-muted">
                      {STATUS_MEANINGS[record.status]}
                    </dd>
                  </div>
                ) : null}
              </dl>

              {evidence !== null ? (
                <p
                  className={`mt-3 flex gap-2.5 rounded-xl border border-dashed px-3.5 py-2.5 text-xs leading-relaxed ${
                    rejected && record.status === "pendiente"
                      ? "border-amber/45 bg-amber/8 text-[#7a4a13]"
                      : "border-forest/15 bg-cream text-muted"
                  }`}
                >
                  <span className="font-mono tracking-[0.1em] whitespace-nowrap uppercase">
                    Pendiente
                  </span>
                  <span>{evidence}</span>
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
