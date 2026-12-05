"use client";

import { useState } from "react";
import { createTimestamp } from "@/lib/demo/time";
import type { Batch, Quantity } from "@/lib/demo/types";
import { IconCheck, IconX } from "@/components/visuals/icons";
import { useDemo } from "./DemoContext";
import { QuantityInput } from "./QuantityInput";

const REJECTION_REASONS: readonly string[] = [
  "Llegó mezclado con materiales secos.",
  "Llegó en mal estado para aprovecharlo.",
  "No había capacidad para recibirlo.",
];

/**
 * Confirmación o rechazo de una recepción.
 *
 * La cantidad recibida se registra aparte de la declarada: si no coinciden, el
 * pasaporte conserva las dos. Rechazar también es una respuesta legítima, y
 * detiene el recorrido en lugar de dejarlo a medias.
 */
export function ReceptionForm({ batch }: { batch: Batch }) {
  const { dispatch } = useDemo();
  const [received, setReceived] = useState<Quantity>({
    // Se parte de lo declarado, pero el receptor puede corregirlo libremente.
    value: batch.declared.value,
    unit: batch.declared.unit,
    kind: batch.declared.kind,
  });
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState<string>(REJECTION_REASONS[0]);

  if (rejecting) {
    return (
      <div className="mt-5 border-t border-forest/8 pt-5">
        <p className="text-sm font-medium text-forest">
          ¿Por qué no se puede recibir?
        </p>
        <div className="mt-3 flex flex-col gap-2">
          {REJECTION_REASONS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={reason === option}
              onClick={() => setReason(option)}
              className={`rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                reason === option
                  ? "border-amber bg-amber/12 text-[#7a4a13]"
                  : "border-forest/12 bg-white text-forest hover:border-amber/50"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() =>
              dispatch({
                type: "reject-reception",
                batchId: batch.id,
                reason,
                at: createTimestamp(),
              })
            }
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#8a5416] px-5 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            <IconX className="h-4 w-4" />
            Simular: rechazar la recepción
          </button>
          <button
            type="button"
            onClick={() => setRejecting(false)}
            className="inline-flex items-center justify-center rounded-full border border-forest/15 bg-white px-5 py-3 text-sm font-medium text-forest transition-colors hover:bg-mint/40"
          >
            Volver
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-5 border-t border-forest/8 pt-5">
      <QuantityInput
        quantity={received}
        onChange={setReceived}
        legend="¿Cuánto llegó realmente?"
        help="Puede no coincidir con lo que declaró el puesto. Si no coincide, el pasaporte guarda las dos cifras sin reemplazar ninguna."
      />

      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={() =>
            dispatch({
              type: "confirm-reception",
              batchId: batch.id,
              received,
              at: createTimestamp(),
            })
          }
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-forest px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-green"
        >
          <IconCheck className="h-4 w-4" />
          Simular: confirmar la recepción
        </button>
        <button
          type="button"
          onClick={() => setRejecting(true)}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-amber/50 bg-white px-5 py-3.5 text-sm font-medium text-[#8a5416] transition-colors hover:bg-amber/10"
        >
          No puedo recibirlo
        </button>
      </div>
    </div>
  );
}
