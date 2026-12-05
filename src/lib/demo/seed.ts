import { fixedTimestamp } from "./time";
import { STAGES } from "./types";
import type {
  ActorRole,
  Batch,
  DemoState,
  Stage,
  StageRecord,
} from "./types";

/**
 * Actores de la demostración.
 *
 * Son ficticios y deben seguir siéndolo. No se nombra ninguna persona,
 * empresa, cooperativa ni centro de acopio real: nada de lo que aparece aquí
 * representa un acuerdo existente.
 */
export const DEMO_ACTORS: Record<ActorRole, string> = {
  comerciante: "Comerciante de demostración · Puesto D-12",
  recoleccion: "Recolección de demostración · Turno mañana",
  receptor: "Receptor de demostración · R-1",
};

function emptyStage(): StageRecord {
  return {
    status: "pendiente",
    at: null,
    actorRole: null,
    actorLabel: null,
    info: null,
  };
}

/** Todas las etapas en pendiente, para construir un lote nuevo. */
export function emptyStages(): Record<Stage, StageRecord> {
  return STAGES.reduce(
    (acc, stage) => {
      acc[stage] = emptyStage();
      return acc;
    },
    {} as Record<Stage, StageRecord>,
  );
}

/**
 * Lotes sembrados.
 *
 * Sus fechas son fijas y están escritas a mano: el estado inicial debe ser
 * idéntico en el servidor y en el navegador para que la hidratación coincida.
 * Uno llega hasta la recepción confirmada, y el otro acaba de separarse, para
 * que la demostración empiece con los dos caminos a la vista.
 */
function seedBatches(): Batch[] {
  const uno: Batch = {
    id: "ECO-DEMO-0001",
    createdAt: fixedTimestamp("2026-12-02T13:15:00.000Z", "2 dic 2026 · 09:15"),
    wasteType: "mixto",
    declared: { value: 3, unit: "bolsas", kind: "estimada" },
    received: { value: 11.5, unit: "kg", kind: "pesada" },
    destination: null,
    rejection: null,
    stages: {
      ...emptyStages(),
      generado: {
        status: "registrado",
        at: fixedTimestamp("2026-12-02T13:15:00.000Z", "2 dic 2026 · 09:15"),
        actorRole: "comerciante",
        actorLabel: DEMO_ACTORS.comerciante,
        info: "Declarado a ojo: 3 bolsas.",
      },
      separado: {
        status: "registrado",
        at: fixedTimestamp("2026-12-02T13:40:00.000Z", "2 dic 2026 · 09:40"),
        actorRole: "comerciante",
        actorLabel: DEMO_ACTORS.comerciante,
        info: "Apartado en un recipiente propio del puesto.",
      },
      entregado: {
        status: "confirmado",
        at: fixedTimestamp("2026-12-02T15:05:00.000Z", "2 dic 2026 · 11:05"),
        actorRole: "recoleccion",
        actorLabel: DEMO_ACTORS.recoleccion,
        info: "Retiro confirmado por el personal de recolección.",
      },
      recibido: {
        status: "confirmado",
        at: fixedTimestamp("2026-12-02T18:20:00.000Z", "2 dic 2026 · 14:20"),
        actorRole: "receptor",
        actorLabel: DEMO_ACTORS.receptor,
        info: "Pesado al llegar: 11,5 kilos.",
      },
    },
  };

  const dos: Batch = {
    id: "ECO-DEMO-0002",
    createdAt: fixedTimestamp("2026-12-03T12:50:00.000Z", "3 dic 2026 · 08:50"),
    wasteType: "verduras",
    declared: { value: 1, unit: "canastos", kind: "estimada" },
    received: null,
    destination: null,
    rejection: null,
    stages: {
      ...emptyStages(),
      generado: {
        status: "registrado",
        at: fixedTimestamp("2026-12-03T12:50:00.000Z", "3 dic 2026 · 08:50"),
        actorRole: "comerciante",
        actorLabel: DEMO_ACTORS.comerciante,
        info: "Declarado a ojo: 1 canasto.",
      },
      separado: {
        status: "registrado",
        at: fixedTimestamp("2026-12-03T13:10:00.000Z", "3 dic 2026 · 09:10"),
        actorRole: "comerciante",
        actorLabel: DEMO_ACTORS.comerciante,
        info: "Apartado junto al puesto, sin recipiente diferenciado.",
      },
    },
  };

  return [uno, dos];
}

export function createInitialState(): DemoState {
  const batches = seedBatches();
  return {
    batches,
    nextSequence: batches.length + 1,
    selectedBatchId: batches[0].id,
  };
}

/** Identificador legible y estable, sin valores aleatorios. */
export function formatBatchId(sequence: number): string {
  return `ECO-DEMO-${String(sequence).padStart(4, "0")}`;
}
