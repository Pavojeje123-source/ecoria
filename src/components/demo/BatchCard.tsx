"use client";

import { STAGE_LABELS, WASTE_TYPE_LABELS } from "@/lib/demo/labels";
import { currentStage, isRejected } from "@/lib/demo/rules";
import type { Batch } from "@/lib/demo/types";
import { IconArrowRight } from "@/components/visuals/icons";
import { QuantityTag } from "./QuantityTag";
import { StageProgress } from "./StageProgress";
import { StatusBadge } from "./StatusBadge";
import { WASTE_TYPE_ICONS } from "./visualMaps";

export function BatchCard({
  batch,
  onOpenPassport,
}: {
  batch: Batch;
  onOpenPassport: (batchId: string) => void;
}) {
  const stage = currentStage(batch);
  const rejected = isRejected(batch);
  const Icon = WASTE_TYPE_ICONS[batch.wasteType];

  return (
    <article className="rounded-2xl border border-forest/10 bg-white p-5 transition-shadow duration-300 hover:shadow-[0_20px_44px_-34px_rgba(18,61,42,0.45)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint/50 text-green">
            <Icon className="h-5 w-5" />
          </span>
          <div>
            <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-muted">
              {batch.id}
            </p>
            <h3 className="text-base font-semibold text-forest sm:text-lg">
              {WASTE_TYPE_LABELS[batch.wasteType]}
            </h3>
          </div>
        </div>
        <StatusBadge
          status={rejected ? "rechazado" : batch.stages[stage].status}
        />
      </div>

      {/* Declarado y recibido conviven: nunca se reemplaza uno por el otro. */}
      <dl className="mt-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <dt className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
            Declarado
          </dt>
          <dd>
            <QuantityTag quantity={batch.declared} size="sm" />
          </dd>
        </div>
        {batch.received !== null ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <dt className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
              Recibido
            </dt>
            <dd>
              <QuantityTag quantity={batch.received} size="sm" />
            </dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-5">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <p className="text-xs text-muted">
            Última etapa:{" "}
            <span className="font-medium text-forest">
              {rejected ? "Recepción rechazada" : STAGE_LABELS[stage]}
            </span>
          </p>
          <p className="font-mono text-[0.5625rem] tracking-[0.1em] text-muted/70 uppercase">
            {batch.createdAt.label}
          </p>
        </div>
        <StageProgress batch={batch} />
      </div>

      <button
        type="button"
        onClick={() => onOpenPassport(batch.id)}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-forest/15 bg-cream px-4 py-3 text-sm font-medium text-forest transition-colors hover:border-green/40 hover:bg-mint/50 sm:w-auto"
      >
        Ver pasaporte del residuo
        <IconArrowRight className="h-4 w-4" />
      </button>
    </article>
  );
}
