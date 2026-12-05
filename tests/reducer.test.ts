import { describe, it, expect } from "vitest";
import { demoReducer, type DemoAction } from "@/lib/demo/reducer";
import { createInitialState } from "@/lib/demo/seed";
import { canConfirmValorization } from "@/lib/demo/rules";
import { STAGES, type DemoState } from "@/lib/demo/types";
import { quantity, T } from "./helpers";

function find(state: DemoState, id: string) {
  const batch = state.batches.find((b) => b.id === id);
  if (batch === undefined) throw new Error(`lote ${id} no encontrado`);
  return batch;
}

/** Aplica varias acciones en orden, como lo haría la interfaz. */
function run(state: DemoState, ...actions: DemoAction[]): DemoState {
  return actions.reduce(demoReducer, state);
}

describe("estado inicial de la demostración", () => {
  const state = createInitialState();

  it("siembra dos lotes", () => {
    expect(state.batches).toHaveLength(2);
    expect(state.nextSequence).toBe(3);
  });

  it("ningún lote sembrado está aprovechado", () => {
    expect(
      state.batches.every((b) => b.stages.aprovechado.status === "pendiente"),
    ).toBe(true);
  });

  it("las fechas sembradas son fijas, para que el render sea determinista", () => {
    const uno = find(state, "ECO-DEMO-0001");
    expect(uno.createdAt.label).toBe("2 dic 2026 · 09:15");
    expect(uno.createdAt.iso).toBe("2026-12-02T13:15:00.000Z");
  });
});

describe("crear un lote", () => {
  const state = demoReducer(createInitialState(), {
    type: "create-batch",
    wasteType: "frutas",
    declared: quantity(2, "bolsas", "estimada"),
    at: T,
  });

  it("recibe un identificador legible y secuencial", () => {
    expect(state.batches[0].id).toBe("ECO-DEMO-0003");
    expect(state.nextSequence).toBe(4);
  });

  it("queda solo generado, y como registrado, no confirmado", () => {
    const batch = state.batches[0];
    expect(batch.stages.generado.status).toBe("registrado");
    expect(batch.stages.generado.actorRole).toBe("comerciante");
    STAGES.slice(1).forEach((stage) => {
      expect(batch.stages[stage].status).toBe("pendiente");
    });
  });

  it("no nace con cantidad recibida ni destino", () => {
    expect(state.batches[0].received).toBeNull();
    expect(state.batches[0].destination).toBeNull();
  });

  it("queda seleccionado para ver su pasaporte", () => {
    expect(state.selectedBatchId).toBe("ECO-DEMO-0003");
  });
});

describe("las transiciones inválidas no cambian nada", () => {
  const base = demoReducer(createInitialState(), {
    type: "create-batch",
    wasteType: "frutas",
    declared: quantity(2, "bolsas"),
    at: T,
  });
  const id = "ECO-DEMO-0003";

  it("entregar sin separar es una operación nula", () => {
    const after = demoReducer(base, { type: "mark-delivered", batchId: id, at: T });
    expect(find(after, id).stages.entregado.status).toBe("pendiente");
  });

  it("confirmar el retiro sin entrega declarada es una operación nula", () => {
    const after = demoReducer(base, { type: "confirm-pickup", batchId: id, at: T });
    expect(find(after, id).stages.entregado.status).toBe("pendiente");
  });

  it("confirmar la recepción sin entrega es una operación nula", () => {
    const after = demoReducer(base, {
      type: "confirm-reception",
      batchId: id,
      received: quantity(5, "kg", "pesada"),
      at: T,
    });
    expect(find(after, id).stages.recibido.status).toBe("pendiente");
    expect(find(after, id).received).toBeNull();
  });

  it("confirmar el aprovechamiento sin cumplir requisitos es una operación nula", () => {
    const after = demoReducer(base, {
      type: "confirm-valorization",
      batchId: id,
      at: T,
    });
    expect(find(after, id).stages.aprovechado.status).toBe("pendiente");
  });

  it("separar dos veces no duplica ni reescribe la etapa", () => {
    const once = demoReducer(base, { type: "mark-separated", batchId: id, at: T });
    const twice = demoReducer(once, {
      type: "mark-separated",
      batchId: id,
      at: { iso: "2030-01-01T00:00:00.000Z", label: "otra fecha" },
    });
    expect(find(twice, id).stages.separado.at?.label).toBe(T.label);
  });

  it("una acción sobre un lote inexistente no altera el estado", () => {
    const after = demoReducer(base, {
      type: "mark-separated",
      batchId: "NO-EXISTE",
      at: T,
    });
    expect(after.batches).toEqual(base.batches);
  });
});

describe("recorrido completo de un lote", () => {
  const id = "ECO-DEMO-0003";
  const created = demoReducer(createInitialState(), {
    type: "create-batch",
    wasteType: "verduras",
    declared: quantity(3, "bolsas", "estimada"),
    at: T,
  });

  const delivered = run(
    created,
    { type: "mark-separated", batchId: id, at: T },
    { type: "mark-delivered", batchId: id, at: T },
  );

  it("la entrega declarada por el comerciante queda registrada", () => {
    expect(find(delivered, id).stages.entregado.status).toBe("registrado");
    expect(find(delivered, id).stages.entregado.actorRole).toBe("comerciante");
  });

  const pickedUp = demoReducer(delivered, {
    type: "confirm-pickup",
    batchId: id,
    at: T,
  });

  it("el retiro confirmado lo firma la recolección", () => {
    expect(find(pickedUp, id).stages.entregado.status).toBe("confirmado");
    expect(find(pickedUp, id).stages.entregado.actorRole).toBe("recoleccion");
  });

  const recibido = demoReducer(pickedUp, {
    type: "confirm-reception",
    batchId: id,
    received: quantity(11.5, "kg", "pesada"),
    at: T,
  });

  it("la cantidad declarada no se sobrescribe con la recibida", () => {
    const batch = find(recibido, id);
    expect(batch.declared).toEqual(quantity(3, "bolsas", "estimada"));
    expect(batch.received).toEqual(quantity(11.5, "kg", "pesada"));
  });

  it("aún con recepción confirmada, no está aprovechado", () => {
    expect(find(recibido, id).stages.aprovechado.status).toBe("pendiente");
    expect(canConfirmValorization(find(recibido, id))).toBe(false);
  });

  const withDestination = demoReducer(recibido, {
    type: "set-destination",
    batchId: id,
    destination: { kind: "compostaje", note: "Pila propia, lote 4" },
  });

  it("registrar el destino no avanza la etapa de aprovechamiento", () => {
    expect(find(withDestination, id).destination).not.toBeNull();
    expect(find(withDestination, id).stages.aprovechado.status).toBe(
      "pendiente",
    );
  });

  const valorized = demoReducer(withDestination, {
    type: "confirm-valorization",
    batchId: id,
    at: T,
  });

  it("la confirmación explícita del receptor cierra el recorrido", () => {
    const batch = find(valorized, id);
    expect(batch.stages.aprovechado.status).toBe("confirmado");
    expect(batch.stages.aprovechado.actorRole).toBe("receptor");
  });

  it("avanzar etapas no reescribe el historial anterior", () => {
    const inicial = find(created, id);
    const final = find(valorized, id);
    expect(final.stages.generado).toEqual(inicial.stages.generado);
    expect(final.createdAt).toEqual(inicial.createdAt);
    expect(final.stages.entregado.actorRole).toBe("recoleccion");
  });
});

describe("rechazo de la recepción", () => {
  const id = "ECO-DEMO-0002";
  const base = run(
    createInitialState(),
    { type: "mark-delivered", batchId: id, at: T },
    { type: "confirm-pickup", batchId: id, at: T },
  );

  const rejected = demoReducer(base, {
    type: "reject-reception",
    batchId: id,
    reason: "Llegó mezclado con materiales secos.",
    at: T,
  });

  it("registra el motivo, el actor y la fecha", () => {
    const batch = find(rejected, id);
    expect(batch.rejection?.reason).toBe(
      "Llegó mezclado con materiales secos.",
    );
    expect(batch.rejection?.actorLabel).toContain("Receptor");
    expect(batch.rejection?.at).toEqual(T);
  });

  it("no marca el lote como recibido", () => {
    expect(find(rejected, id).stages.recibido.status).toBe("pendiente");
    expect(find(rejected, id).received).toBeNull();
  });

  it("un lote rechazado no acepta destino", () => {
    const after = demoReducer(rejected, {
      type: "set-destination",
      batchId: id,
      destination: { kind: "compostaje", note: "x" },
    });
    expect(find(after, id).destination).toBeNull();
  });

  it("un lote rechazado no puede aprovecharse", () => {
    const after = demoReducer(rejected, {
      type: "confirm-valorization",
      batchId: id,
      at: T,
    });
    expect(find(after, id).stages.aprovechado.status).toBe("pendiente");
  });
});

describe("el reducer es puro", () => {
  it("no muta el estado que recibe", () => {
    const state = createInitialState();
    const snapshot = structuredClone(state);
    demoReducer(state, {
      type: "create-batch",
      wasteType: "frutas",
      declared: quantity(1, "bolsas"),
      at: T,
    });
    expect(state).toEqual(snapshot);
  });

  it("la misma entrada produce la misma salida", () => {
    const state = createInitialState();
    const action: DemoAction = {
      type: "mark-separated",
      batchId: "ECO-DEMO-0002",
      at: T,
    };
    expect(demoReducer(state, action)).toEqual(demoReducer(state, action));
  });

  it("deja intactos los lotes que no son el objetivo", () => {
    const state = createInitialState();
    const after = demoReducer(state, {
      type: "mark-delivered",
      batchId: "ECO-DEMO-0002",
      at: T,
    });
    expect(find(after, "ECO-DEMO-0001")).toEqual(
      find(state, "ECO-DEMO-0001"),
    );
  });
});

describe("reiniciar la demostración", () => {
  it("vuelve exactamente al estado inicial", () => {
    const touched = run(
      createInitialState(),
      {
        type: "create-batch",
        wasteType: "otros",
        declared: quantity(9, "canastos"),
        at: T,
      },
      { type: "mark-separated", batchId: "ECO-DEMO-0003", at: T },
    );
    expect(demoReducer(touched, { type: "reset" })).toEqual(
      createInitialState(),
    );
  });
});
