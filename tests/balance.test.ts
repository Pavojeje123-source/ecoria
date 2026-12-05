import { describe, it, expect } from "vitest";
import {
  declaredQuantities,
  groupQuantities,
  receivedQuantities,
  tallyStages,
} from "@/lib/demo/balance";
import { formatQuantity } from "@/lib/demo/labels";
import { STAGES } from "@/lib/demo/types";
import { makeBatch, quantity, T } from "./helpers";

describe("las cantidades solo se suman dentro del mismo grupo", () => {
  it("no suma kilos con bolsas", () => {
    const groups = groupQuantities([
      quantity(10, "kg", "pesada"),
      quantity(3, "bolsas", "pesada"),
    ]);
    expect(groups).toHaveLength(2);
    expect(groups.find((g) => g.unit === "kg")?.total).toBe(10);
    expect(groups.find((g) => g.unit === "bolsas")?.total).toBe(3);
  });

  it("no suma una estimación con un pesaje de la misma unidad", () => {
    const groups = groupQuantities([
      quantity(3, "bolsas", "estimada"),
      quantity(4, "bolsas", "pesada"),
    ]);
    expect(groups).toHaveLength(2);
    expect(
      groups.find((g) => g.kind === "estimada")?.total,
    ).toBe(3);
    expect(groups.find((g) => g.kind === "pesada")?.total).toBe(4);
  });

  it("sí suma dentro de un mismo par unidad + procedencia", () => {
    const groups = groupQuantities([
      quantity(3, "bolsas", "estimada"),
      quantity(2, "bolsas", "estimada"),
      quantity(1.5, "bolsas", "estimada"),
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0].total).toBe(6.5);
    expect(groups[0].count).toBe(3);
  });

  it("las tres unidades y las dos procedencias dan hasta seis grupos", () => {
    const groups = groupQuantities([
      quantity(1, "kg", "estimada"),
      quantity(1, "kg", "pesada"),
      quantity(1, "bolsas", "estimada"),
      quantity(1, "bolsas", "pesada"),
      quantity(1, "canastos", "estimada"),
      quantity(1, "canastos", "pesada"),
    ]);
    expect(groups).toHaveLength(6);
    expect(groups.every((g) => g.total === 1 && g.count === 1)).toBe(true);
  });

  it("una lista vacía no produce grupos ni ceros engañosos", () => {
    expect(groupQuantities([])).toEqual([]);
  });

  it("mantiene un decimal sin acumular error de coma flotante", () => {
    const groups = groupQuantities([
      quantity(0.1, "kg", "pesada"),
      quantity(0.2, "kg", "pesada"),
    ]);
    expect(groups[0].total).toBe(0.3);
  });
});

describe("declarado y recibido se agrupan por separado", () => {
  const batches = [
    makeBatch({
      id: "A",
      upTo: "recibido",
      declared: quantity(3, "bolsas", "estimada"),
      received: quantity(11.5, "kg", "pesada"),
    }),
    makeBatch({
      id: "B",
      upTo: "separado",
      declared: quantity(2, "bolsas", "estimada"),
      received: null,
    }),
  ];

  it("lo declarado no incluye lo recibido", () => {
    const declared = declaredQuantities(batches);
    expect(declared).toHaveLength(2);
    expect(declared.every((q) => q.unit === "bolsas")).toBe(true);
  });

  it("lo recibido solo cuenta lotes con cantidad registrada", () => {
    const received = receivedQuantities(batches);
    expect(received).toHaveLength(1);
    expect(received[0].unit).toBe("kg");
  });

  it("un lote rechazado no entra en lo declarado", () => {
    const conRechazo = [
      ...batches,
      makeBatch({
        id: "C",
        upTo: "entregado",
        received: null,
        rejection: { at: T, reason: "Mezclado", actorLabel: "Receptor demo" },
      }),
    ];
    expect(declaredQuantities(conRechazo)).toHaveLength(2);
  });
});

describe("las etapas se cuentan en lotes y no se acumulan", () => {
  const batches = [
    makeBatch({ id: "A", upTo: "aprovechado" }),
    makeBatch({ id: "B", upTo: "entregado" }),
    makeBatch({ id: "C", upTo: "generado" }),
  ];

  it("ninguna etapa supera el número total de lotes", () => {
    const tallies = tallyStages(batches);
    expect(tallies.every((t) => t.alcanzados <= batches.length)).toBe(true);
  });

  it("un lote completo aparece en las cinco etapas sin duplicarse", () => {
    const tallies = tallyStages([makeBatch({ upTo: "aprovechado" })]);
    expect(tallies.every((t) => t.alcanzados === 1)).toBe(true);
    // Sumar las etapas daría 5 para un solo lote: por eso nunca se suman.
    const sumaIncorrecta = tallies.reduce((a, t) => a + t.alcanzados, 0);
    expect(sumaIncorrecta).toBe(5);
    expect(sumaIncorrecta).not.toBe(1);
  });

  it("distingue registrados de confirmados en cada etapa", () => {
    const tallies = tallyStages([makeBatch({ upTo: "entregado" })]);
    const separado = tallies.find((t) => t.stage === "separado");
    const entregado = tallies.find((t) => t.stage === "entregado");
    expect(separado?.registrados).toBe(1);
    expect(separado?.confirmados).toBe(0);
    expect(entregado?.confirmados).toBe(1);
    expect(entregado?.registrados).toBe(0);
  });

  it("alcanzados es exactamente registrados más confirmados", () => {
    tallyStages(batches).forEach((t) => {
      expect(t.alcanzados).toBe(t.registrados + t.confirmados);
    });
  });

  it("devuelve una entrada por etapa, en el orden del recorrido", () => {
    expect(tallyStages(batches).map((t) => t.stage)).toEqual([...STAGES]);
  });

  it("sin lotes, todas las etapas quedan en cero", () => {
    expect(tallyStages([]).every((t) => t.alcanzados === 0)).toBe(true);
  });
});

describe("formato de cantidades", () => {
  it("usa singular y plural correctamente", () => {
    expect(formatQuantity(1, "bolsas")).toBe("1 bolsa");
    expect(formatQuantity(2, "bolsas")).toBe("2 bolsas");
    expect(formatQuantity(1, "canastos")).toBe("1 canasto");
    expect(formatQuantity(1, "kg")).toBe("1 kilo");
  });

  it("escribe los decimales con coma, como en Bolivia", () => {
    expect(formatQuantity(11.5, "kg")).toBe("11,5 kilos");
  });

  it("no añade decimales a los enteros", () => {
    expect(formatQuantity(12, "kg")).toBe("12 kilos");
  });
});
