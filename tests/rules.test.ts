import { describe, it, expect } from "vitest";
import {
  canConfirmPickup,
  canConfirmReception,
  canConfirmValorization,
  canMarkDelivered,
  canMarkSeparated,
  currentStage,
  isAwaitingReception,
  isRejected,
  missingRequirementsForValorization,
  nextStepFor,
  pendingEvidenceFor,
  reachedStageCount,
} from "@/lib/demo/rules";
import { STAGES } from "@/lib/demo/types";
import { makeBatch, quantity, T } from "./helpers";

describe("reglas de transición: no se pueden saltar etapas", () => {
  it("un lote recién generado no puede entregarse sin separarse", () => {
    const batch = makeBatch({ upTo: "generado" });
    expect(canMarkSeparated(batch)).toBe(true);
    expect(canMarkDelivered(batch)).toBe(false);
  });

  it("un lote sin entregar no puede recibirse", () => {
    const batch = makeBatch({ upTo: "separado" });
    expect(canConfirmReception(batch)).toBe(false);
    expect(isAwaitingReception(batch)).toBe(false);
  });

  it("una etapa ya alcanzada no se vuelve a declarar", () => {
    const batch = makeBatch({ upTo: "separado" });
    expect(canMarkSeparated(batch)).toBe(false);
  });

  it("el retiro solo se confirma sobre una entrega declarada", () => {
    expect(canConfirmPickup(makeBatch({ upTo: "separado" }))).toBe(false);
    expect(canConfirmPickup(makeBatch({ upTo: "entregado-declarado" }))).toBe(
      true,
    );
    // Ya confirmado: no se confirma dos veces.
    expect(canConfirmPickup(makeBatch({ upTo: "entregado" }))).toBe(false);
  });

  it("el recorrido completo recorre las cinco etapas en orden", () => {
    const points = [
      "generado",
      "separado",
      "entregado",
      "recibido",
      "aprovechado",
    ] as const;
    points.forEach((point, index) => {
      const batch = makeBatch({ upTo: point });
      expect(reachedStageCount(batch)).toBe(index + 1);
      expect(currentStage(batch)).toBe(STAGES[index]);
    });
  });
});

describe("registrado no es lo mismo que confirmado", () => {
  it("una entrega declarada por el comerciante queda registrada, no confirmada", () => {
    const batch = makeBatch({ upTo: "entregado-declarado" });
    expect(batch.stages.entregado.status).toBe("registrado");
    expect(batch.stages.entregado.actorRole).toBe("comerciante");
  });

  it("el retiro confirmado lo firma la recolección, no el comerciante", () => {
    const batch = makeBatch({ upTo: "entregado" });
    expect(batch.stages.entregado.status).toBe("confirmado");
    expect(batch.stages.entregado.actorRole).toBe("recoleccion");
  });

  it("una declaración propia deja constancia de que nadie la verificó", () => {
    const batch = makeBatch({ upTo: "separado" });
    expect(pendingEvidenceFor(batch, "separado")).toMatch(/sin verificación/i);
  });

  it("una entrega declarada señala que falta la confirmación de recolección", () => {
    const batch = makeBatch({ upTo: "entregado-declarado" });
    expect(pendingEvidenceFor(batch, "entregado")).toMatch(/recolección/i);
  });
});

describe("el aprovechamiento exige recepción, destino y confirmación", () => {
  it("un lote recibido sin destino no puede aprovecharse", () => {
    const batch = makeBatch({ upTo: "recibido" });
    expect(canConfirmValorization(batch)).toBe(false);
    expect(missingRequirementsForValorization(batch)).toHaveLength(1);
    expect(missingRequirementsForValorization(batch)[0]).toMatch(/destino/i);
  });

  it("un lote con destino pero sin recepción confirmada no puede aprovecharse", () => {
    const batch = makeBatch({
      upTo: "entregado",
      received: null,
      destination: { kind: "compostaje", note: "Pila propia" },
    });
    expect(canConfirmValorization(batch)).toBe(false);
    const missing = missingRequirementsForValorization(batch);
    expect(missing.some((m) => /recepción/i.test(m))).toBe(true);
    expect(missing.some((m) => /cantidad/i.test(m))).toBe(true);
  });

  it("un destino sin descripción no cuenta como información suficiente", () => {
    const batch = makeBatch({
      upTo: "recibido",
      destination: { kind: "compostaje", note: "   " },
    });
    expect(canConfirmValorization(batch)).toBe(false);
    expect(missingRequirementsForValorization(batch)[0]).toMatch(/describir/i);
  });

  it("con recepción confirmada, cantidad y destino descrito sí puede confirmarse", () => {
    const batch = makeBatch({
      upTo: "recibido",
      destination: { kind: "compostaje", note: "Pila propia, lote 4" },
    });
    expect(missingRequirementsForValorization(batch)).toEqual([]);
    expect(canConfirmValorization(batch)).toBe(true);
  });

  it("un lote ya aprovechado no se vuelve a confirmar", () => {
    const batch = makeBatch({
      upTo: "aprovechado",
      destination: { kind: "compostaje", note: "Pila propia" },
    });
    expect(canConfirmValorization(batch)).toBe(false);
  });

  it("registrar el destino no es por sí mismo el aprovechamiento", () => {
    const sinDestino = makeBatch({ upTo: "recibido" });
    const conDestino = makeBatch({
      upTo: "recibido",
      destination: { kind: "biodigestion", note: "Planta de demostración" },
    });
    // Cambia la posibilidad de confirmar, nunca el estado de la etapa.
    expect(sinDestino.stages.aprovechado.status).toBe("pendiente");
    expect(conDestino.stages.aprovechado.status).toBe("pendiente");
    expect(canConfirmValorization(conDestino)).toBe(true);
  });
});

describe("rechazo de la recepción", () => {
  const rechazado = makeBatch({
    upTo: "entregado",
    received: null,
    rejection: { at: T, reason: "Llegó mezclado", actorLabel: "Receptor demo" },
  });

  it("queda marcado como rechazado", () => {
    expect(isRejected(rechazado)).toBe(true);
  });

  it("un lote rechazado nunca puede aprovecharse", () => {
    expect(canConfirmValorization(rechazado)).toBe(false);
    expect(missingRequirementsForValorization(rechazado)[0]).toMatch(
      /rechazada/i,
    );
  });

  it("un lote rechazado no avanza por ninguna vía", () => {
    expect(canMarkSeparated(rechazado)).toBe(false);
    expect(canMarkDelivered(rechazado)).toBe(false);
    expect(canConfirmPickup(rechazado)).toBe(false);
    expect(isAwaitingReception(rechazado)).toBe(false);
  });

  it("explica en las etapas pendientes que el recorrido se detuvo", () => {
    expect(pendingEvidenceFor(rechazado, "recibido")).toMatch(/se detuvo/i);
  });

  it("el motivo del rechazo queda registrado", () => {
    expect(rechazado.rejection?.reason).toBe("Llegó mezclado");
    expect(rechazado.rejection?.actorLabel).toBeTruthy();
    expect(rechazado.rejection?.at).toBeTruthy();
  });
});

describe("siguiente paso y actor responsable", () => {
  const casos = [
    ["generado", "separar", "comerciante"],
    ["separado", "entregar", "comerciante"],
    ["entregado-declarado", "confirmar-retiro", "recoleccion"],
    ["entregado", "recibir", "receptor"],
  ] as const;

  casos.forEach(([upTo, kind, actor]) => {
    it(`en ${upTo} toca ${kind} al rol ${actor}`, () => {
      const step = nextStepFor(makeBatch({ upTo }));
      expect(step.kind).toBe(kind);
      expect(step.actor).toBe(actor);
    });
  });

  it("tras recibir sin destino, el siguiente paso es registrarlo", () => {
    const step = nextStepFor(makeBatch({ upTo: "recibido" }));
    expect(step.kind).toBe("registrar-destino");
    expect(step.actor).toBe("receptor");
  });

  it("con destino registrado, falta la confirmación explícita", () => {
    const step = nextStepFor(
      makeBatch({
        upTo: "recibido",
        destination: { kind: "compostaje", note: "Pila" },
      }),
    );
    expect(step.kind).toBe("confirmar-aprovechamiento");
    expect(step.actor).toBe("receptor");
  });

  it("un lote rechazado no tiene siguiente paso ni actor", () => {
    const step = nextStepFor(
      makeBatch({
        upTo: "entregado",
        rejection: { at: T, reason: "x", actorLabel: "y" },
      }),
    );
    expect(step.kind).toBe("rechazado");
    expect(step.actor).toBeNull();
  });
});

describe("cantidades declarada y recibida", () => {
  it("se conservan por separado aunque usen unidades distintas", () => {
    const batch = makeBatch({
      upTo: "recibido",
      declared: quantity(3, "bolsas", "estimada"),
      received: quantity(11.5, "kg", "pesada"),
    });
    expect(batch.declared.unit).toBe("bolsas");
    expect(batch.received?.unit).toBe("kg");
    expect(batch.declared.kind).toBe("estimada");
    expect(batch.received?.kind).toBe("pesada");
  });

  it("falta la cantidad recibida se señala como requisito", () => {
    const batch = makeBatch({ upTo: "recibido", received: null });
    expect(
      missingRequirementsForValorization(batch).some((m) =>
        /cantidad/i.test(m),
      ),
    ).toBe(true);
  });
});
