import { STAGES } from "./types";
import type { Batch, Stage } from "./types";

/**
 * Reglas de integridad de la trazabilidad.
 *
 * Este archivo es el corazón de la propuesta. Si una regla se relaja aquí, el
 * Pasaporte deja de significar algo: por eso las condiciones viven en un solo
 * lugar y la interfaz solo las consulta, nunca las reimplementa.
 */

/** Un lote rechazado no continúa el recorrido. */
export function isRejected(batch: Batch): boolean {
  return batch.rejection !== null;
}

/** Última etapa alcanzada, es decir, no pendiente. */
export function currentStage(batch: Batch): Stage {
  let reached: Stage = "generado";
  for (const stage of STAGES) {
    if (batch.stages[stage].status !== "pendiente") reached = stage;
  }
  return reached;
}

/** Cuántas etapas tienen ya algún registro. Para los indicadores de avance. */
export function reachedStageCount(batch: Batch): number {
  return STAGES.filter((stage) => batch.stages[stage].status !== "pendiente")
    .length;
}

/**
 * Requisitos que faltan para confirmar el aprovechamiento.
 *
 * Devuelve la lista vacía solo cuando se cumple todo. Un lote NO se considera
 * aprovechado por haber sido registrado, separado o recogido: hace falta que
 * el receptor confirme la recepción, que exista información del destino y que
 * el receptor confirme el aprovechamiento de forma explícita.
 */
export function missingRequirementsForValorization(batch: Batch): string[] {
  const missing: string[] = [];

  if (isRejected(batch)) {
    missing.push("La recepción de este lote fue rechazada.");
    return missing;
  }

  if (batch.stages.recibido.status !== "confirmado") {
    missing.push("El receptor todavía no confirmó la recepción.");
  }

  if (batch.received === null) {
    missing.push("Falta registrar la cantidad que realmente se recibió.");
  }

  if (batch.destination === null) {
    missing.push("Falta registrar el destino de aprovechamiento.");
  } else if (batch.destination.note.trim().length === 0) {
    missing.push("Falta describir el destino de aprovechamiento.");
  }

  return missing;
}

export function canConfirmValorization(batch: Batch): boolean {
  return (
    batch.stages.aprovechado.status !== "confirmado" &&
    missingRequirementsForValorization(batch).length === 0
  );
}

/** El comerciante solo puede declarar la separación de un lote ya generado. */
export function canMarkSeparated(batch: Batch): boolean {
  return (
    !isRejected(batch) &&
    batch.stages.generado.status !== "pendiente" &&
    batch.stages.separado.status === "pendiente"
  );
}

/** No se entrega lo que no se separó: sería un lote mezclado. */
export function canMarkDelivered(batch: Batch): boolean {
  return (
    !isRejected(batch) &&
    batch.stages.separado.status !== "pendiente" &&
    batch.stages.entregado.status === "pendiente"
  );
}

/** El personal de recolección confirma el retiro que el comerciante declaró. */
export function canConfirmPickup(batch: Batch): boolean {
  return (
    !isRejected(batch) && batch.stages.entregado.status === "registrado"
  );
}

/** Solo puede recibirse un lote que ya salió del puesto. */
export function canConfirmReception(batch: Batch): boolean {
  return (
    !isRejected(batch) &&
    batch.stages.entregado.status !== "pendiente" &&
    batch.stages.recibido.status !== "confirmado"
  );
}

/** Lotes que el receptor tiene a la vista para decidir. */
export function isAwaitingReception(batch: Batch): boolean {
  return (
    !isRejected(batch) &&
    batch.stages.entregado.status !== "pendiente" &&
    batch.stages.recibido.status === "pendiente"
  );
}

/**
 * Qué evidencia falta en una etapa concreta.
 *
 * Se deriva del estado actual en lugar de guardarse en el lote: así nunca
 * puede quedar un texto desactualizado contradiciendo los datos.
 */
export function pendingEvidenceFor(batch: Batch, stage: Stage): string | null {
  if (isRejected(batch) && batch.stages[stage].status === "pendiente") {
    return "El recorrido se detuvo: la recepción fue rechazada.";
  }

  switch (stage) {
    case "generado":
      return batch.stages.generado.status === "pendiente"
        ? "Falta registrar el lote."
        : null;

    case "separado":
      if (batch.stages.separado.status === "pendiente") {
        return "El comerciante todavía no declaró la separación.";
      }
      // Declaración propia: nadie externo la verificó.
      return "Sin verificación de un tercero.";

    case "entregado":
      if (batch.stages.entregado.status === "pendiente") {
        return "El lote todavía no salió del puesto.";
      }
      if (batch.stages.entregado.status === "registrado") {
        return "Pendiente de confirmación del personal de recolección.";
      }
      return null;

    case "recibido":
      if (batch.stages.recibido.status === "pendiente") {
        return "Pendiente de que el receptor confirme y registre cuánto llegó.";
      }
      return null;

    case "aprovechado": {
      if (batch.stages.aprovechado.status === "confirmado") return null;
      const missing = missingRequirementsForValorization(batch);
      return missing.length > 0 ? missing.join(" ") : null;
    }
  }
}

/** Dónde se encuentra el lote y a quién le toca actuar. */
export type NextStep =
  | { kind: "separar"; actor: "comerciante" }
  | { kind: "entregar"; actor: "comerciante" }
  | { kind: "confirmar-retiro"; actor: "recoleccion" }
  | { kind: "recibir"; actor: "receptor" }
  | { kind: "registrar-destino"; actor: "receptor" }
  | { kind: "confirmar-aprovechamiento"; actor: "receptor" }
  | { kind: "completo"; actor: null }
  | { kind: "rechazado"; actor: null };

/**
 * Siguiente paso del recorrido.
 *
 * Centralizar esto evita que cada vista deduzca por su cuenta en qué punto
 * está un lote, que es justo la clase de duplicación que termina mostrando
 * estados contradictorios.
 */
export function nextStepFor(batch: Batch): NextStep {
  if (isRejected(batch)) return { kind: "rechazado", actor: null };
  if (batch.stages.aprovechado.status === "confirmado") {
    return { kind: "completo", actor: null };
  }
  if (batch.stages.separado.status === "pendiente") {
    return { kind: "separar", actor: "comerciante" };
  }
  if (batch.stages.entregado.status === "pendiente") {
    return { kind: "entregar", actor: "comerciante" };
  }
  if (batch.stages.entregado.status === "registrado") {
    return { kind: "confirmar-retiro", actor: "recoleccion" };
  }
  if (batch.stages.recibido.status !== "confirmado") {
    return { kind: "recibir", actor: "receptor" };
  }
  if (batch.destination === null) {
    return { kind: "registrar-destino", actor: "receptor" };
  }
  return { kind: "confirmar-aprovechamiento", actor: "receptor" };
}

/** Texto del siguiente paso, en lenguaje cotidiano. */
export const NEXT_STEP_LABELS: Record<NextStep["kind"], string> = {
  separar: "Declarar que el residuo se apartó de los materiales secos.",
  entregar: "Declarar que el residuo salió del puesto.",
  "confirmar-retiro":
    "El personal de recolección confirma que retiró el residuo.",
  recibir: "El receptor confirma la recepción y anota cuánto llegó.",
  "registrar-destino": "El receptor registra el destino de aprovechamiento.",
  "confirmar-aprovechamiento":
    "El receptor confirma el aprovechamiento de forma explícita.",
  completo: "El recorrido está completo en esta demostración.",
  rechazado: "El recorrido se detuvo: la recepción fue rechazada.",
};
