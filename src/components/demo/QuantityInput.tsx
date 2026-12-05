"use client";

import { useId } from "react";
import { MEASUREMENT_LABELS, UNIT_LABELS } from "@/lib/demo/labels";
import type { MeasurementKind, Quantity, Unit } from "@/lib/demo/types";
import { IconMinus, IconPlus, IconScale } from "@/components/visuals/icons";
import { UNIT_ICONS } from "./visualMaps";

const UNITS: readonly Unit[] = ["kg", "bolsas", "canastos"];
const KINDS: readonly MeasurementKind[] = ["estimada", "pesada"];

/** Los kilos admiten medios; las bolsas y los canastos, no. */
function stepFor(unit: Unit): number {
  return unit === "kg" ? 0.5 : 1;
}

function clamp(value: number, unit: Unit): number {
  const step = stepFor(unit);
  const rounded = Math.round(value / step) * step;
  return Math.min(999, Math.max(step, Number(rounded.toFixed(1))));
}

/**
 * Entrada de cantidad pensada para un puesto de mercado.
 *
 * Decisiones deliberadas: se puede registrar sin tocar el teclado (botones
 * grandes de más y menos), la unidad se elige antes que el número, y nunca se
 * exige una cantidad exacta — «a ojo» es una respuesta válida y queda marcada
 * como tal en lugar de disfrazarse de medición.
 */
export function QuantityInput({
  quantity,
  onChange,
  legend,
  help,
}: {
  quantity: Quantity;
  onChange: (next: Quantity) => void;
  legend: string;
  help?: string;
}) {
  const inputId = useId();
  const step = stepFor(quantity.unit);

  const setUnit = (unit: Unit) =>
    onChange({ ...quantity, unit, value: clamp(quantity.value, unit) });

  const setValue = (value: number) =>
    onChange({ ...quantity, value: clamp(value, quantity.unit) });

  return (
    <div>
      <p className="text-sm font-medium text-forest">{legend}</p>
      {help ? (
        <p className="mt-1 text-sm leading-relaxed text-muted">{help}</p>
      ) : null}

      {/* Unidad */}
      <fieldset className="mt-4">
        <legend className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
          ¿En qué lo mides?
        </legend>
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {UNITS.map((unit) => {
            const Icon = UNIT_ICONS[unit];
            const active = quantity.unit === unit;
            return (
              <button
                key={unit}
                type="button"
                aria-pressed={active}
                onClick={() => setUnit(unit)}
                className={`flex flex-col items-center gap-2 rounded-xl border px-2 py-3.5 text-sm font-medium transition-colors ${
                  active
                    ? "border-green bg-forest text-white"
                    : "border-forest/12 bg-white text-forest hover:border-green/40 hover:bg-mint/40"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="capitalize">{UNIT_LABELS[unit].plural}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Cantidad */}
      <div className="mt-5">
        <label
          htmlFor={inputId}
          className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase"
        >
          ¿Cuánto es, más o menos?
        </label>
        <div className="mt-2.5 flex items-stretch gap-2">
          <button
            type="button"
            onClick={() => setValue(quantity.value - step)}
            aria-label={`Quitar ${step} ${UNIT_LABELS[quantity.unit].plural}`}
            className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-forest/15 bg-white text-forest transition-colors hover:border-green/40 hover:bg-mint/40 active:bg-mint"
          >
            <IconMinus className="h-5 w-5" />
          </button>

          <div className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-forest/15 bg-cream px-3">
            <input
              id={inputId}
              type="number"
              inputMode="decimal"
              min={step}
              max={999}
              step={step}
              value={quantity.value}
              onChange={(event) => {
                const parsed = Number(event.target.value);
                if (Number.isFinite(parsed)) setValue(parsed);
              }}
              className="w-20 bg-transparent text-center text-2xl font-semibold text-forest tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <span className="text-sm text-muted">
              {UNIT_LABELS[quantity.unit].plural}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setValue(quantity.value + step)}
            aria-label={`Añadir ${step} ${UNIT_LABELS[quantity.unit].plural}`}
            className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-forest/15 bg-white text-forest transition-colors hover:border-green/40 hover:bg-mint/40 active:bg-mint"
          >
            <IconPlus className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Procedencia del dato */}
      <fieldset className="mt-5">
        <legend className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
          ¿Cómo lo supiste?
        </legend>
        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
          {KINDS.map((kind) => {
            const active = quantity.kind === kind;
            const isEstimate = kind === "estimada";
            return (
              <button
                key={kind}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...quantity, kind })}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors ${
                  active
                    ? isEstimate
                      ? "border-amber bg-amber/12 text-[#7a4a13]"
                      : "border-green bg-mint/60 text-forest"
                    : "border-forest/12 bg-white text-forest hover:border-green/40 hover:bg-mint/30"
                }`}
              >
                {isEstimate ? (
                  <span
                    aria-hidden="true"
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center text-lg font-semibold"
                  >
                    ≈
                  </span>
                ) : (
                  <IconScale className="h-5 w-5 shrink-0" />
                )}
                <span>
                  <span className="block text-sm font-medium">
                    {MEASUREMENT_LABELS[kind]}
                  </span>
                  <span className="block text-xs opacity-75">
                    {isEstimate
                      ? "Un cálculo aproximado, sin balanza"
                      : "Con una balanza a mano"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
