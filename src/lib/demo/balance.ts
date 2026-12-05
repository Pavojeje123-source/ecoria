import { STAGES } from "./types";
import type {
  Batch,
  MeasurementKind,
  Quantity,
  Stage,
  Unit,
} from "./types";

/**
 * Agregados del balance de trazabilidad.
 *
 * Dos reglas gobiernan este archivo:
 *
 * 1. Las etapas se cuentan en lotes, no en cantidades. Un mismo lote aparece
 *    en varias etapas, así que esas cuentas describen avance y jamás deben
 *    sumarse entre sí como si fueran materiales distintos.
 * 2. Las cantidades solo se suman dentro de un mismo par unidad + procedencia.
 *    Kilos con kilos, bolsas con bolsas, estimaciones con estimaciones. Mezclar
 *    kilos con bolsas, o una estimación con un pesaje, produciría una cifra que
 *    no significa nada.
 */

export type StageTally = {
  stage: Stage;
  registrados: number;
  confirmados: number;
  /** Lotes que alcanzaron la etapa, con cualquier estado. */
  alcanzados: number;
};

export function tallyStages(batches: Batch[]): StageTally[] {
  return STAGES.map((stage) => {
    const records = batches.map((batch) => batch.stages[stage]);
    const registrados = records.filter(
      (record) => record.status === "registrado",
    ).length;
    const confirmados = records.filter(
      (record) => record.status === "confirmado",
    ).length;
    return {
      stage,
      registrados,
      confirmados,
      alcanzados: registrados + confirmados,
    };
  });
}

export type QuantityGroup = {
  unit: Unit;
  kind: MeasurementKind;
  /** Suma válida: todos los elementos comparten unidad y procedencia. */
  total: number;
  /** Cuántos lotes componen la suma. */
  count: number;
};

export function groupQuantities(quantities: Quantity[]): QuantityGroup[] {
  const groups = new Map<string, QuantityGroup>();

  for (const quantity of quantities) {
    const key = `${quantity.unit}|${quantity.kind}`;
    const existing = groups.get(key);
    if (existing === undefined) {
      groups.set(key, {
        unit: quantity.unit,
        kind: quantity.kind,
        total: quantity.value,
        count: 1,
      });
    } else {
      existing.total = Number((existing.total + quantity.value).toFixed(1));
      existing.count += 1;
    }
  }

  return [...groups.values()];
}

/** Cantidades declaradas en origen, de lotes no rechazados. */
export function declaredQuantities(batches: Batch[]): Quantity[] {
  return batches
    .filter((batch) => batch.rejection === null)
    .map((batch) => batch.declared);
}

/** Cantidades registradas por quien recibió. */
export function receivedQuantities(batches: Batch[]): Quantity[] {
  return batches
    .map((batch) => batch.received)
    .filter((quantity): quantity is Quantity => quantity !== null);
}
