"use client";

import { useState } from "react";
import { WASTE_TYPE_LABELS } from "@/lib/demo/labels";
import { createTimestamp } from "@/lib/demo/time";
import type { Quantity, WasteType } from "@/lib/demo/types";
import { IconArrowRight } from "@/components/visuals/icons";
import { useDemo } from "./DemoContext";
import { QuantityInput } from "./QuantityInput";
import { WASTE_TYPE_ICONS } from "./visualMaps";

const WASTE_TYPES: readonly WasteType[] = [
  "frutas",
  "verduras",
  "mixto",
  "otros",
];

const DEFAULT_QUANTITY: Quantity = {
  value: 1,
  unit: "bolsas",
  kind: "estimada",
};

/**
 * Registro de un lote.
 *
 * Todo en una sola pantalla y tres decisiones: qué es, cuánto es y cómo lo
 * supiste. No se pide nombre, teléfono ni ningún dato personal: para esta
 * demostración no hace falta, y en un sistema real tampoco debería pedirse
 * más de lo imprescindible.
 */
export function RegisterBatchForm({
  onRegistered,
}: {
  onRegistered?: (batchId: string) => void;
}) {
  const { dispatch, state } = useDemo();
  const [wasteType, setWasteType] = useState<WasteType>("mixto");
  const [quantity, setQuantity] = useState<Quantity>(DEFAULT_QUANTITY);
  const [justRegistered, setJustRegistered] = useState<string | null>(null);

  function handleSubmit() {
    // El identificador se calcula igual que en el reducer, para poder
    // informarlo sin leer el estado después de despachar.
    const nextId = `ECO-DEMO-${String(state.nextSequence).padStart(4, "0")}`;
    dispatch({
      type: "create-batch",
      wasteType,
      declared: quantity,
      at: createTimestamp(),
    });
    setJustRegistered(nextId);
    setQuantity(DEFAULT_QUANTITY);
    onRegistered?.(nextId);
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-forest/10 bg-white">
      <header className="border-b border-forest/8 bg-cream px-5 py-4 sm:px-6">
        <p className="font-mono text-[0.625rem] tracking-[0.16em] text-green uppercase">
          Paso a paso
        </p>
        <h2 className="mt-1 text-lg font-semibold text-forest sm:text-xl">
          Anotar lo que estás separando
        </h2>
      </header>

      <div className="flex flex-col gap-7 p-5 sm:p-6">
        {/* 1 · Tipo */}
        <fieldset>
          <legend className="text-sm font-medium text-forest">
            1 · ¿Qué estás separando?
          </legend>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {WASTE_TYPES.map((type) => {
              const Icon = WASTE_TYPE_ICONS[type];
              const active = wasteType === type;
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setWasteType(type)}
                  className={`flex min-h-[5.5rem] flex-col items-start justify-between gap-2 rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? "border-green bg-forest text-white"
                      : "border-forest/12 bg-white text-forest hover:border-green/40 hover:bg-mint/40"
                  }`}
                >
                  <Icon className="h-6 w-6" />
                  <span className="text-sm leading-snug font-medium">
                    {WASTE_TYPE_LABELS[type]}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* 2 · Cantidad */}
        <div className="border-t border-forest/8 pt-7">
          <QuantityInput
            quantity={quantity}
            onChange={setQuantity}
            legend="2 · ¿Cuánto es?"
            help="Si no tienes balanza, no hay problema: un cálculo a ojo también sirve y queda anotado como tal."
          />
        </div>

        {/* 3 · Registrar */}
        <div className="border-t border-forest/8 pt-7">
          <p className="text-sm font-medium text-forest">3 · Guardar el lote</p>
          <button
            type="button"
            onClick={handleSubmit}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-6 py-4 text-base font-medium text-white transition-colors hover:bg-green active:translate-y-px"
          >
            Registrar lote de demostración
            <IconArrowRight className="h-5 w-5" />
          </button>

          {justRegistered !== null ? (
            <p
              role="status"
              className="mt-3 rounded-xl border border-green/25 bg-mint/50 px-4 py-3 text-sm leading-relaxed text-forest"
            >
              Lote{" "}
              <span className="font-mono font-medium">{justRegistered}</span>{" "}
              anotado en la demostración. Todavía está solo{" "}
              <strong className="font-medium">generado</strong>: para que avance
              hace falta declarar la separación.
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
