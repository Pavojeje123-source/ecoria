"use client";

import {
  declaredQuantities,
  groupQuantities,
  receivedQuantities,
  tallyStages,
  type QuantityGroup,
} from "@/lib/demo/balance";
import {
  formatQuantity,
  MEASUREMENT_LABELS,
  STAGE_LABELS,
} from "@/lib/demo/labels";
import { isRejected } from "@/lib/demo/rules";
import { IconAlert } from "@/components/visuals/icons";
import { useDemo } from "./DemoContext";

/**
 * Balance de trazabilidad.
 *
 * Es la parte más importante de la propuesta y la más fácil de hacer mal. Un
 * lote registrado, separado, entregado y recibido es UN lote, no cuatro: por
 * eso aquí se cuentan lotes por etapa y nunca se acumulan entre sí. Las
 * cantidades se agrupan por unidad y por procedencia, porque sumar kilos con
 * bolsas, o estimaciones con pesajes, daría una cifra sin significado.
 */
export function TraceabilityBalance() {
  const { state } = useDemo();
  const batches = state.batches;

  const tallies = tallyStages(batches);
  const declared = groupQuantities(declaredQuantities(batches));
  const received = groupQuantities(receivedQuantities(batches));
  const rejectedCount = batches.filter(isRejected).length;
  const totalBatches = batches.length;

  return (
    <section
      aria-labelledby="balance-titulo"
      className="rounded-3xl border border-forest/10 bg-white p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[0.625rem] tracking-[0.16em] text-green uppercase">
            Integridad de los datos
          </p>
          <h2
            id="balance-titulo"
            className="mt-1.5 text-lg font-semibold text-forest sm:text-xl"
          >
            Balance de trazabilidad
          </h2>
        </div>
        <p className="font-mono text-[0.625rem] tracking-[0.12em] text-muted uppercase">
          {totalBatches} {totalBatches === 1 ? "lote" : "lotes"} en la
          demostración
        </p>
      </div>

      {/* La regla que evita inflar los resultados */}
      <p className="mt-5 flex gap-3 rounded-xl border border-forest/12 bg-cream px-4 py-3.5 text-sm leading-relaxed text-forest">
        <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-mint text-green">
          <IconAlert className="h-3.5 w-3.5" />
        </span>
        <span>
          Un mismo lote aparece en varias etapas.{" "}
          <strong className="font-medium">Estas cifras no se suman</strong>:
          describen hasta dónde llegó cada lote, no cantidades distintas de
          residuo.
        </span>
      </p>

      {/* Lotes por etapa */}
      <div className="mt-6">
        <h3 className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
          Lotes que alcanzaron cada etapa
        </h3>
        <ul className="mt-3 flex flex-col gap-2.5">
          {tallies.map((tally) => {
            const ratio =
              totalBatches === 0 ? 0 : tally.alcanzados / totalBatches;
            return (
              <li key={tally.stage} className="flex items-center gap-3">
                <span className="w-24 shrink-0 text-sm text-forest sm:w-28">
                  {STAGE_LABELS[tally.stage]}
                </span>
                <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-forest/8">
                  <span
                    className="absolute inset-y-0 left-0 rounded-full bg-green transition-[width] duration-500 ease-out"
                    style={{ width: `${Math.round(ratio * 100)}%` }}
                  />
                </span>
                <span className="w-32 shrink-0 text-right font-mono text-[0.625rem] tracking-[0.06em] text-muted">
                  {tally.alcanzados} de {totalBatches}
                  {tally.confirmados > 0 ? (
                    <span className="text-green">
                      {" "}
                      · {tally.confirmados} conf.
                    </span>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ul>
        {rejectedCount > 0 ? (
          <p className="mt-3 text-xs text-[#8a5416]">
            {rejectedCount}{" "}
            {rejectedCount === 1
              ? "lote con recepción rechazada: no continúa el recorrido."
              : "lotes con recepción rechazada: no continúan el recorrido."}
          </p>
        ) : null}
      </div>

      {/* Cantidades, agrupadas sin mezclar */}
      <div className="mt-8 grid gap-6 border-t border-forest/8 pt-6 sm:grid-cols-2">
        <QuantityGroups
          title="Declarado en origen"
          groups={declared}
          empty="Sin lotes declarados."
        />
        <QuantityGroups
          title="Registrado al recibir"
          groups={received}
          empty="Ningún receptor registró cantidades todavía."
        />
      </div>

      <p className="mt-5 text-xs leading-relaxed text-muted">
        No sumamos kilos con bolsas ni canastos, ni mezclamos estimaciones con
        pesajes: cada grupo se cuenta por separado porque son datos de distinta
        naturaleza. Lo declarado y lo recibido también se mantienen aparte, ya
        que pueden no coincidir y esa diferencia es información útil.
      </p>
    </section>
  );
}

function QuantityGroups({
  title,
  groups,
  empty,
}: {
  title: string;
  groups: QuantityGroup[];
  empty: string;
}) {
  return (
    <div>
      <h3 className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
        {title}
      </h3>
      {groups.length === 0 ? (
        <p className="mt-3 text-sm text-muted/80">{empty}</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {groups.map((group) => {
            const isEstimate = group.kind === "estimada";
            return (
              <li
                key={`${group.unit}-${group.kind}`}
                className={`flex items-baseline justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                  isEstimate
                    ? "border-dashed border-amber/45 bg-amber/5"
                    : "border-green/20 bg-mint/35"
                }`}
              >
                <span className="text-sm font-medium text-forest">
                  {isEstimate ? "≈ " : ""}
                  {formatQuantity(group.total, group.unit)}
                </span>
                <span className="text-right font-mono text-[0.5625rem] tracking-[0.1em] text-muted uppercase">
                  {MEASUREMENT_LABELS[group.kind]}
                  <br />
                  {group.count} {group.count === 1 ? "lote" : "lotes"}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
