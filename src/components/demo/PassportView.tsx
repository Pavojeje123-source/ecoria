"use client";

import {
  ACTOR_LABELS,
  DESTINATION_LABELS,
  WASTE_TYPE_LABELS,
} from "@/lib/demo/labels";
import {
  canConfirmPickup,
  canMarkDelivered,
  canMarkSeparated,
  isRejected,
  nextStepFor,
  NEXT_STEP_LABELS,
  reachedStageCount,
} from "@/lib/demo/rules";
import { createTimestamp } from "@/lib/demo/time";
import { STAGES } from "@/lib/demo/types";
import {
  IconArrowRight,
  IconPassport,
  IconX,
} from "@/components/visuals/icons";
import { useDemo } from "./DemoContext";
import { PassportTimeline } from "./PassportTimeline";
import { QuantityTag } from "./QuantityTag";
import { SimulationPanel } from "./SimulationPanel";
import { WASTE_TYPE_ICONS } from "./visualMaps";

export function PassportView({
  onGoToReceiver,
}: {
  onGoToReceiver: (batchId: string) => void;
}) {
  const { state, dispatch, selectedBatch } = useDemo();

  if (selectedBatch === null) {
    return (
      <p className="rounded-2xl border border-dashed border-forest/15 bg-white px-5 py-12 text-center text-sm text-muted">
        Elige un lote en el panel del comerciante para ver su pasaporte.
      </p>
    );
  }

  const batch = selectedBatch;
  const Icon = WASTE_TYPE_ICONS[batch.wasteType];
  const step = nextStepFor(batch);
  const rejected = isRejected(batch);
  const reached = reachedStageCount(batch);

  return (
    <div className="flex flex-col gap-6">
      {/* Selector de lote */}
      {state.batches.length > 1 ? (
        <div>
          <p className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
            Lote en pantalla
          </p>
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
            {state.batches.map((item) => {
              const active = item.id === batch.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    dispatch({ type: "select-batch", batchId: item.id })
                  }
                  className={`shrink-0 rounded-full border px-3.5 py-2 font-mono text-[0.6875rem] tracking-[0.08em] transition-colors ${
                    active
                      ? "border-green bg-forest text-white"
                      : "border-forest/12 bg-white text-muted hover:border-green/40 hover:text-forest"
                  }`}
                >
                  {item.id}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Cabecera del pasaporte */}
      <section className="overflow-hidden rounded-3xl border border-forest/10 bg-white">
        <div className="relative overflow-hidden bg-forest px-5 py-6 sm:px-7 sm:py-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:radial-gradient(#DCEFE2_1px,transparent_1px)] [background-size:20px_20px]"
          />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-mint">
                <Icon className="h-6 w-6" />
              </span>
              <div>
                <p className="flex items-center gap-2 font-mono text-[0.625rem] tracking-[0.16em] text-sage uppercase">
                  <IconPassport className="h-3.5 w-3.5" />
                  Pasaporte del residuo
                </p>
                <h2 className="mt-1 font-mono text-lg font-semibold tracking-[0.06em] text-white sm:text-xl">
                  {batch.id}
                </h2>
                <p className="mt-0.5 text-sm text-mint/80">
                  {WASTE_TYPE_LABELS[batch.wasteType]} · registrado el{" "}
                  {batch.createdAt.label}
                </p>
              </div>
            </div>
            <p className="rounded-full border border-sage/30 px-3 py-1.5 font-mono text-[0.625rem] tracking-[0.12em] text-mint/90 uppercase">
              {reached} de {STAGES.length} etapas
            </p>
          </div>
        </div>

        {/* Cantidades: declarada y recibida, nunca sumadas */}
        <div className="grid gap-5 border-b border-forest/8 bg-cream px-5 py-5 sm:grid-cols-2 sm:px-7">
          <div>
            <p className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
              Cantidad declarada en origen
            </p>
            <div className="mt-2">
              <QuantityTag quantity={batch.declared} />
            </div>
          </div>
          <div>
            <p className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
              Cantidad registrada al recibir
            </p>
            <div className="mt-2">
              {batch.received === null ? (
                <span className="inline-block rounded-lg border border-dashed border-muted/30 px-3 py-1.5 text-sm text-muted">
                  Sin registrar
                </span>
              ) : (
                <QuantityTag quantity={batch.received} />
              )}
            </div>
          </div>
          {batch.declared.unit !== batch.received?.unit &&
          batch.received !== null ? (
            <p className="text-xs leading-relaxed text-muted sm:col-span-2">
              Las dos cantidades están en unidades distintas, así que no son
              comparables entre sí y no se suman. Ambas se conservan tal como
              las registró cada parte.
            </p>
          ) : null}
        </div>

        {/* Destino */}
        {batch.destination !== null ? (
          <div className="border-b border-forest/8 px-5 py-5 sm:px-7">
            <p className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
              Destino de aprovechamiento declarado
            </p>
            <p className="mt-2 text-sm text-forest">
              <span className="font-medium">
                {DESTINATION_LABELS[batch.destination.kind]}
              </span>
              {batch.destination.note.trim().length > 0 ? (
                <span className="text-muted"> · {batch.destination.note}</span>
              ) : null}
            </p>
          </div>
        ) : null}

        {/* Rechazo */}
        {rejected && batch.rejection !== null ? (
          <div className="border-b border-amber/30 bg-amber/8 px-5 py-5 sm:px-7">
            <p className="flex items-center gap-2 font-mono text-[0.625rem] tracking-[0.14em] text-[#8a5416] uppercase">
              <IconX className="h-3.5 w-3.5" />
              Recepción rechazada
            </p>
            <p className="mt-2 text-sm leading-relaxed text-forest">
              {batch.rejection.reason}
            </p>
            <p className="mt-1.5 text-xs text-muted">
              {batch.rejection.actorLabel} · {batch.rejection.at.label}
            </p>
          </div>
        ) : null}

        {/* Línea de tiempo */}
        <div className="px-5 py-7 sm:px-7">
          <PassportTimeline batch={batch} />
        </div>
      </section>

      {/* Simulación */}
      <SimulationPanel
        title="Avanzar el recorrido de este lote"
        description="Estos botones imitan acciones de personas que no están presentes. Nada de esto ocurre realmente ni queda guardado en ningún sistema."
      >
        <p className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-forest">
          <span className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
            Siguiente paso
          </span>
          <span>{NEXT_STEP_LABELS[step.kind]}</span>
          {step.actor !== null ? (
            <span className="rounded-full border border-forest/12 bg-white px-2.5 py-0.5 text-xs text-muted">
              {ACTOR_LABELS[step.actor]}
            </span>
          ) : null}
        </p>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          {canMarkSeparated(batch) ? (
            <SimButton
              onClick={() =>
                dispatch({
                  type: "mark-separated",
                  batchId: batch.id,
                  at: createTimestamp(),
                })
              }
            >
              Simular: el comerciante lo apartó
            </SimButton>
          ) : null}

          {canMarkDelivered(batch) ? (
            <SimButton
              onClick={() =>
                dispatch({
                  type: "mark-delivered",
                  batchId: batch.id,
                  at: createTimestamp(),
                })
              }
            >
              Simular: el comerciante lo entregó
            </SimButton>
          ) : null}

          {canConfirmPickup(batch) ? (
            <SimButton
              onClick={() =>
                dispatch({
                  type: "confirm-pickup",
                  batchId: batch.id,
                  at: createTimestamp(),
                })
              }
            >
              Simular: la recolección confirma el retiro
            </SimButton>
          ) : null}

          {step.actor === "receptor" ? (
            <SimButton onClick={() => onGoToReceiver(batch.id)} variant="link">
              Continuar en el panel del receptor
              <IconArrowRight className="h-4 w-4" />
            </SimButton>
          ) : null}

          {step.kind === "completo" ? (
            <p className="text-sm text-muted">
              No queda ningún paso por simular en este lote. Puedes registrar
              otro o reiniciar la demostración.
            </p>
          ) : null}

          {step.kind === "rechazado" ? (
            <p className="text-sm text-muted">
              Un lote rechazado no continúa. Reinicia la demostración para
              volver a intentarlo.
            </p>
          ) : null}
        </div>
      </SimulationPanel>
    </div>
  );
}

function SimButton({
  children,
  onClick,
  variant = "solid",
}: {
  children: React.ReactNode;
  onClick: () => void;
  variant?: "solid" | "link";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-medium transition-colors ${
        variant === "solid"
          ? "bg-forest text-white hover:bg-green"
          : "border border-forest/15 bg-white text-forest hover:border-green/40 hover:bg-mint/50"
      }`}
    >
      {children}
    </button>
  );
}
