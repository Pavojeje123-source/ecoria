"use client";

import { useState } from "react";
import { DESTINATION_LABELS } from "@/lib/demo/labels";
import {
  canConfirmValorization,
  missingRequirementsForValorization,
} from "@/lib/demo/rules";
import { createTimestamp } from "@/lib/demo/time";
import type { Batch, DestinationKind } from "@/lib/demo/types";
import { IconCheck } from "@/components/visuals/icons";
import { useDemo } from "./DemoContext";

const KINDS: readonly DestinationKind[] = [
  "compostaje",
  "alimentacion-animal",
  "biodigestion",
  "otro",
];

/**
 * Destino y confirmación del aprovechamiento.
 *
 * Son dos actos separados a propósito. Registrar un destino no marca el lote
 * como aprovechado: la confirmación es un paso explícito y posterior, y solo
 * se habilita cuando no falta ningún requisito. Las categorías son genéricas
 * porque no existe ningún receptor acordado al que nombrar.
 */
export function DestinationForm({ batch }: { batch: Batch }) {
  const { dispatch } = useDemo();
  const [kind, setKind] = useState<DestinationKind>(
    batch.destination?.kind ?? "compostaje",
  );
  const [note, setNote] = useState(batch.destination?.note ?? "");

  const missing = missingRequirementsForValorization(batch);
  const ready = canConfirmValorization(batch);

  return (
    <div className="mt-5 border-t border-forest/8 pt-5">
      <p className="text-sm font-medium text-forest">
        ¿Qué destino tuvo el material?
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {KINDS.map((option) => {
          const active = kind === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => setKind(option)}
              className={`rounded-xl border px-3.5 py-3 text-sm font-medium transition-colors ${
                active
                  ? "border-green bg-forest text-white"
                  : "border-forest/12 bg-white text-forest hover:border-green/40 hover:bg-mint/40"
              }`}
            >
              {DESTINATION_LABELS[option]}
            </button>
          );
        })}
      </div>

      <label className="mt-4 block">
        <span className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
          Describe el destino
        </span>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={2}
          placeholder="Por ejemplo: pila de compostaje propia, lote 4."
          className="mt-2 w-full resize-none rounded-xl border border-forest/15 bg-white px-3.5 py-3 text-sm text-forest placeholder:text-muted/60 focus-visible:border-green"
        />
      </label>

      <button
        type="button"
        onClick={() =>
          dispatch({
            type: "set-destination",
            batchId: batch.id,
            destination: { kind, note },
          })
        }
        disabled={note.trim().length === 0}
        className="mt-1 inline-flex w-full items-center justify-center rounded-full border border-forest/15 bg-white px-5 py-3 text-sm font-medium text-forest transition-colors hover:border-green/40 hover:bg-mint/50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white sm:w-auto"
      >
        Simular: guardar el destino
      </button>

      {/* Confirmación explícita, siempre separada del registro del destino */}
      <div className="mt-5 rounded-xl border border-forest/10 bg-cream p-4">
        <p className="text-sm font-medium text-forest">
          Confirmar el aprovechamiento
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-muted">
          Este es un acto aparte. Un lote no se considera aprovechado por
          haberse registrado, separado, recogido ni por tener un destino
          anotado.
        </p>

        {missing.length > 0 ? (
          <ul className="mt-3 flex flex-col gap-1.5">
            {missing.map((item) => (
              <li
                key={item}
                className="flex gap-2 text-xs leading-relaxed text-[#8a5416]"
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber"
                />
                {item}
              </li>
            ))}
          </ul>
        ) : null}

        <button
          type="button"
          disabled={!ready}
          onClick={() =>
            dispatch({
              type: "confirm-valorization",
              batchId: batch.id,
              at: createTimestamp(),
            })
          }
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-green px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-forest disabled:cursor-not-allowed disabled:bg-muted/30 disabled:text-muted"
        >
          <IconCheck className="h-4 w-4" />
          Simular: confirmar el aprovechamiento
        </button>
      </div>
    </div>
  );
}
