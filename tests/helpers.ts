import { emptyStages, DEMO_ACTORS } from "@/lib/demo/seed";
import { fixedTimestamp } from "@/lib/demo/time";
import type { Batch, Quantity, StageRecord } from "@/lib/demo/types";

/** Marca temporal fija, para que las pruebas no dependan del reloj. */
export const T = fixedTimestamp("2026-12-05T12:00:00.000Z", "5 dic 2026 · 08:00");

export function quantity(
  value: number,
  unit: Quantity["unit"],
  kind: Quantity["kind"] = "estimada",
): Quantity {
  return { value, unit, kind };
}

function stage(
  status: StageRecord["status"],
  actorRole: StageRecord["actorRole"],
): StageRecord {
  return {
    status,
    at: T,
    actorRole,
    actorLabel: actorRole === null ? null : DEMO_ACTORS[actorRole],
    info: null,
  };
}

type BatchOverrides = {
  id?: string;
  declared?: Quantity;
  received?: Quantity | null;
  destination?: Batch["destination"];
  rejection?: Batch["rejection"];
  /** Hasta qué punto del recorrido se construye el lote. */
  upTo?: "generado" | "separado" | "entregado-declarado" | "entregado" | "recibido" | "aprovechado";
};

/**
 * Construye un lote en un punto concreto del recorrido.
 *
 * Los estados se escriben a mano en lugar de derivarse del reducer: así una
 * prueba de las reglas no pasa por accidente porque el reducer y las reglas
 * compartan el mismo error.
 */
export function makeBatch(overrides: BatchOverrides = {}): Batch {
  const upTo = overrides.upTo ?? "generado";
  const stages = emptyStages();

  const reach = (point: BatchOverrides["upTo"]) => {
    const order = [
      "generado",
      "separado",
      "entregado-declarado",
      "entregado",
      "recibido",
      "aprovechado",
    ];
    return order.indexOf(upTo as string) >= order.indexOf(point as string);
  };

  if (reach("generado")) stages.generado = stage("registrado", "comerciante");
  if (reach("separado")) stages.separado = stage("registrado", "comerciante");
  if (reach("entregado-declarado")) {
    stages.entregado = stage("registrado", "comerciante");
  }
  if (reach("entregado")) stages.entregado = stage("confirmado", "recoleccion");
  if (reach("recibido")) stages.recibido = stage("confirmado", "receptor");
  if (reach("aprovechado")) {
    stages.aprovechado = stage("confirmado", "receptor");
  }

  const received =
    overrides.received !== undefined
      ? overrides.received
      : reach("recibido")
        ? quantity(10, "kg", "pesada")
        : null;

  return {
    id: overrides.id ?? "ECO-DEMO-9999",
    createdAt: T,
    wasteType: "mixto",
    declared: overrides.declared ?? quantity(3, "bolsas", "estimada"),
    received,
    destination: overrides.destination ?? null,
    rejection: overrides.rejection ?? null,
    stages,
  };
}
