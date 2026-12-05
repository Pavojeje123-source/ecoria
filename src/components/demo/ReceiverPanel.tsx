"use client";

import { useState } from "react";
import { WASTE_TYPE_LABELS } from "@/lib/demo/labels";
import { isAwaitingReception, isRejected } from "@/lib/demo/rules";
import { DEMO_ACTORS } from "@/lib/demo/seed";
import type { Batch } from "@/lib/demo/types";
import { IconAlert, IconArrowRight } from "@/components/visuals/icons";
import { useDemo } from "./DemoContext";
import { DestinationForm } from "./DestinationForm";
import { QuantityTag } from "./QuantityTag";
import { ReceptionForm } from "./ReceptionForm";
import { SimulationPanel } from "./SimulationPanel";
import { StatusBadge } from "./StatusBadge";
import { WASTE_TYPE_ICONS } from "./visualMaps";

/**
 * Panel conceptual del receptor.
 *
 * Es una exploración de cómo podría trabajar alguien capaz de recibir residuos
 * orgánicos. No existe ningún receptor acordado: el actor es ficticio y las
 * categorías de destino son genéricas a propósito.
 */
export function ReceiverPanel({
  initialBatchId,
  onOpenPassport,
}: {
  initialBatchId: string | null;
  onOpenPassport: (batchId: string) => void;
}) {
  const { state } = useDemo();
  const [openBatchId, setOpenBatchId] = useState<string | null>(initialBatchId);

  const pending = state.batches.filter(isAwaitingReception);
  const awaitingDestination = state.batches.filter(
    (batch) =>
      batch.stages.recibido.status === "confirmado" &&
      batch.stages.aprovechado.status !== "confirmado",
  );
  const completed = state.batches.filter(
    (batch) => batch.stages.aprovechado.status === "confirmado",
  );
  const rejected = state.batches.filter(isRejected);

  return (
    <div className="flex flex-col gap-8">
      <p className="flex gap-3 rounded-2xl border border-forest/10 bg-white px-5 py-4 text-sm leading-relaxed text-muted">
        <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-mint/60 text-green">
          <IconAlert className="h-3.5 w-3.5" />
        </span>
        <span>
          Vista conceptual. Actúas como{" "}
          <span className="text-forest">{DEMO_ACTORS.receptor}</span>, un actor
          ficticio. ECORIA no tiene centros de compostaje, empresas ni puntos de
          recepción asociados: averiguar si existen receptores reales en Tarija,
          y bajo qué condiciones, es parte de lo que todavía estamos
          investigando.
        </span>
      </p>

      <ReceiverGroup
        title="Pendientes de recepción"
        description="Lotes que salieron de un puesto y esperan una decisión."
        batches={pending}
        emptyText="Ningún lote espera recepción. Entrega uno desde el panel del comerciante."
        openBatchId={openBatchId}
        onToggle={setOpenBatchId}
        onOpenPassport={onOpenPassport}
        renderForm={(batch) => <ReceptionForm batch={batch} />}
      />

      <ReceiverGroup
        title="Recibidos, sin aprovechamiento confirmado"
        description="La recepción está confirmada. Falta el destino y la confirmación explícita."
        batches={awaitingDestination}
        emptyText="No hay lotes en esta situación."
        openBatchId={openBatchId}
        onToggle={setOpenBatchId}
        onOpenPassport={onOpenPassport}
        renderForm={(batch) => <DestinationForm batch={batch} />}
      />

      {completed.length > 0 ? (
        <ReceiverGroup
          title="Aprovechamiento confirmado"
          description="Recorrido completo en esta demostración."
          batches={completed}
          emptyText=""
          openBatchId={null}
          onToggle={setOpenBatchId}
          onOpenPassport={onOpenPassport}
        />
      ) : null}

      {rejected.length > 0 ? (
        <ReceiverGroup
          title="Recepción rechazada"
          description="El recorrido se detuvo y el lote no continúa."
          batches={rejected}
          emptyText=""
          openBatchId={null}
          onToggle={setOpenBatchId}
          onOpenPassport={onOpenPassport}
        />
      ) : null}

      <SimulationPanel
        title="Qué representa este panel"
        description="Las decisiones de recepción y de aprovechamiento se toman aquí porque, en un sistema real, le corresponderían a quien recibe el material. Ninguna de estas acciones ocurre de verdad."
      >
        <p className="text-sm leading-relaxed text-muted">
          Confirmar una recepción y confirmar un aprovechamiento son dos
          acciones distintas, y en la demostración hace falta realizar ambas por
          separado. Esa separación es intencional: es lo que permitiría
          distinguir un residuo recogido de un residuo realmente aprovechado.
        </p>
      </SimulationPanel>
    </div>
  );
}

function ReceiverGroup({
  title,
  description,
  batches,
  emptyText,
  openBatchId,
  onToggle,
  onOpenPassport,
  renderForm,
}: {
  title: string;
  description: string;
  batches: Batch[];
  emptyText: string;
  openBatchId: string | null;
  onToggle: (batchId: string | null) => void;
  onOpenPassport: (batchId: string) => void;
  renderForm?: (batch: Batch) => React.ReactNode;
}) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-forest sm:text-xl">{title}</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>

      <div className="mt-4 flex flex-col gap-3">
        {batches.length === 0 ? (
          emptyText.length > 0 ? (
            <p className="rounded-2xl border border-dashed border-forest/15 bg-white px-5 py-8 text-center text-sm text-muted">
              {emptyText}
            </p>
          ) : null
        ) : (
          batches.map((batch) => {
            const Icon = WASTE_TYPE_ICONS[batch.wasteType];
            const open = openBatchId === batch.id;
            return (
              <article
                key={batch.id}
                className="rounded-2xl border border-forest/10 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint/50 text-green">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-muted">
                        {batch.id}
                      </p>
                      <h3 className="text-base font-semibold text-forest">
                        {WASTE_TYPE_LABELS[batch.wasteType]}
                      </h3>
                    </div>
                  </div>
                  <StatusBadge
                    status={
                      isRejected(batch)
                        ? "rechazado"
                        : batch.stages.aprovechado.status === "confirmado"
                          ? "confirmado"
                          : batch.stages.recibido.status === "confirmado"
                            ? "confirmado"
                            : "registrado"
                    }
                  />
                </div>

                <dl className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <dt className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
                      Declarado
                    </dt>
                    <dd>
                      <QuantityTag quantity={batch.declared} size="sm" />
                    </dd>
                  </div>
                  {batch.received !== null ? (
                    <div className="flex items-center gap-2.5">
                      <dt className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
                        Recibido
                      </dt>
                      <dd>
                        <QuantityTag quantity={batch.received} size="sm" />
                      </dd>
                    </div>
                  ) : null}
                </dl>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  {renderForm !== undefined ? (
                    <button
                      type="button"
                      onClick={() => onToggle(open ? null : batch.id)}
                      aria-expanded={open}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-green"
                    >
                      {open ? "Cerrar" : "Revisar este lote"}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => onOpenPassport(batch.id)}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-forest/15 bg-cream px-4 py-2.5 text-sm font-medium text-forest transition-colors hover:border-green/40 hover:bg-mint/50"
                  >
                    Ver pasaporte
                    <IconArrowRight className="h-4 w-4" />
                  </button>
                </div>

                {open && renderForm !== undefined ? renderForm(batch) : null}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
