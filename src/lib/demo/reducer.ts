import { formatQuantity } from "./labels";
import { createInitialState, DEMO_ACTORS, emptyStages, formatBatchId } from "./seed";
import {
  canConfirmPickup,
  canConfirmReception,
  canConfirmValorization,
  canMarkDelivered,
  canMarkSeparated,
} from "./rules";
import type {
  Batch,
  DemoState,
  DemoTimestamp,
  Destination,
  Quantity,
  WasteType,
} from "./types";

/**
 * Acciones de la demostración.
 *
 * Las marcas temporales llegan en la acción en lugar de crearse dentro del
 * reducer: así el reducer es puro y se puede razonar sobre él (y más adelante
 * probarlo) sin depender del reloj.
 */
export type DemoAction =
  | {
      type: "create-batch";
      wasteType: WasteType;
      declared: Quantity;
      at: DemoTimestamp;
    }
  | { type: "mark-separated"; batchId: string; at: DemoTimestamp }
  | { type: "mark-delivered"; batchId: string; at: DemoTimestamp }
  | { type: "confirm-pickup"; batchId: string; at: DemoTimestamp }
  | {
      type: "confirm-reception";
      batchId: string;
      received: Quantity;
      at: DemoTimestamp;
    }
  | {
      type: "reject-reception";
      batchId: string;
      reason: string;
      at: DemoTimestamp;
    }
  | { type: "set-destination"; batchId: string; destination: Destination }
  | { type: "confirm-valorization"; batchId: string; at: DemoTimestamp }
  | { type: "select-batch"; batchId: string }
  | { type: "reset" };

/** Aplica un cambio a un único lote, dejando los demás intactos. */
function updateBatch(
  state: DemoState,
  batchId: string,
  change: (batch: Batch) => Batch,
): DemoState {
  return {
    ...state,
    batches: state.batches.map((batch) =>
      batch.id === batchId ? change(batch) : batch,
    ),
  };
}

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case "create-batch": {
      const id = formatBatchId(state.nextSequence);
      const { value, unit, kind } = action.declared;

      const batch: Batch = {
        id,
        createdAt: action.at,
        wasteType: action.wasteType,
        declared: action.declared,
        received: null,
        destination: null,
        rejection: null,
        stages: {
          ...emptyStages(),
          generado: {
            status: "registrado",
            at: action.at,
            actorRole: "comerciante",
            actorLabel: DEMO_ACTORS.comerciante,
            info: `${
              kind === "estimada" ? "Declarado a ojo" : "Pesado en balanza"
            }: ${formatQuantity(value, unit)}.`,
          },
        },
      };

      return {
        ...state,
        // El más reciente primero: es el que la persona acaba de crear.
        batches: [batch, ...state.batches],
        nextSequence: state.nextSequence + 1,
        selectedBatchId: id,
      };
    }

    case "mark-separated":
      return updateBatch(state, action.batchId, (batch) => {
        if (!canMarkSeparated(batch)) return batch;
        return {
          ...batch,
          stages: {
            ...batch.stages,
            separado: {
              status: "registrado",
              at: action.at,
              actorRole: "comerciante",
              actorLabel: DEMO_ACTORS.comerciante,
              info: "El comerciante declaró haberlo apartado.",
            },
          },
        };
      });

    case "mark-delivered":
      return updateBatch(state, action.batchId, (batch) => {
        if (!canMarkDelivered(batch)) return batch;
        return {
          ...batch,
          stages: {
            ...batch.stages,
            entregado: {
              // Declaración del comerciante: todavía nadie la verificó.
              status: "registrado",
              at: action.at,
              actorRole: "comerciante",
              actorLabel: DEMO_ACTORS.comerciante,
              info: "El comerciante declaró haberlo entregado.",
            },
          },
        };
      });

    case "confirm-pickup":
      return updateBatch(state, action.batchId, (batch) => {
        if (!canConfirmPickup(batch)) return batch;
        return {
          ...batch,
          stages: {
            ...batch.stages,
            entregado: {
              status: "confirmado",
              at: action.at,
              actorRole: "recoleccion",
              actorLabel: DEMO_ACTORS.recoleccion,
              info: "Retiro confirmado por el personal de recolección.",
            },
          },
        };
      });

    case "confirm-reception":
      return updateBatch(state, action.batchId, (batch) => {
        if (!canConfirmReception(batch)) return batch;
        const { value, unit, kind } = action.received;
        return {
          ...batch,
          // La cantidad recibida se guarda aparte de la declarada: la
          // diferencia entre ambas es información, no un error que corregir.
          received: action.received,
          rejection: null,
          stages: {
            ...batch.stages,
            recibido: {
              status: "confirmado",
              at: action.at,
              actorRole: "receptor",
              actorLabel: DEMO_ACTORS.receptor,
              info: `${
                kind === "pesada" ? "Pesado al llegar" : "Estimado al llegar"
              }: ${formatQuantity(value, unit)}.`,
            },
          },
        };
      });

    case "reject-reception":
      return updateBatch(state, action.batchId, (batch) => {
        if (!canConfirmReception(batch)) return batch;
        return {
          ...batch,
          received: null,
          destination: null,
          rejection: {
            at: action.at,
            reason: action.reason,
            actorLabel: DEMO_ACTORS.receptor,
          },
          stages: {
            ...batch.stages,
            // El recorrido se detiene: no se marca como recibido.
            recibido: {
              status: "pendiente",
              at: null,
              actorRole: null,
              actorLabel: null,
              info: null,
            },
          },
        };
      });

    case "set-destination":
      return updateBatch(state, action.batchId, (batch) => {
        // Registrar el destino NO marca el lote como aprovechado: eso exige
        // una confirmación explícita y posterior del receptor.
        if (batch.rejection !== null) return batch;
        return { ...batch, destination: action.destination };
      });

    case "confirm-valorization":
      return updateBatch(state, action.batchId, (batch) => {
        if (!canConfirmValorization(batch)) return batch;
        return {
          ...batch,
          stages: {
            ...batch.stages,
            aprovechado: {
              status: "confirmado",
              at: action.at,
              actorRole: "receptor",
              actorLabel: DEMO_ACTORS.receptor,
              info:
                batch.destination === null
                  ? null
                  : `Destino declarado: ${batch.destination.note}`,
            },
          },
        };
      });

    case "select-batch":
      return { ...state, selectedBatchId: action.batchId };

    case "reset":
      return createInitialState();
  }
}
