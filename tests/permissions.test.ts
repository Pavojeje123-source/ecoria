/**
 * Pruebas de la autorización por rol.
 *
 * Importante sobre su alcance: esto prueba el **espejo en el cliente**
 * (`src/lib/auth/permissions.ts`), que existe para no ofrecer botones que
 * vayan a fallar. **No prueba la autorización real**, que vive en las
 * políticas RLS y las funciones `SECURITY DEFINER` de `supabase/migrations/`
 * y que en este repositorio todavía no se ha ejecutado nunca.
 *
 * Aun así, no es una prueba vacía: fija por escrito qué debe conceder y qué
 * debe negar cada rol, de modo que las pruebas pgTAP de RLS tengan una tabla
 * de casos contra la que escribirse, y un cambio silencioso en el espejo
 * rompa algo.
 */

import { describe, expect, it } from "vitest";
import {
  canAttempt,
  canAttemptAdmin,
  canViewLot,
  denyReason,
  type LotAction,
  type LotFacts,
  type Viewer,
} from "@/lib/auth/permissions";
import { safeNextPath } from "@/lib/auth/next-path";
import type { LotParticipantRole, UserRole } from "@/lib/db/types";

const MERCHANT = "perfil-comerciante";
const COLLECTOR = "perfil-recoleccion";
const RECEIVER = "perfil-receptor";
const OTHER_RECEIVER = "perfil-receptor-2";
const ADMIN = "perfil-admin";

/** Historial vacío: el lote acaba de declararse. */
function facts(overrides: Partial<LotFacts> = {}): LotFacts {
  return {
    rejected: false,
    hasSeparated: false,
    hasDeliveryDeclared: false,
    hasPickupConfirmed: false,
    hasReceptionConfirmed: false,
    hasDestinationRecorded: false,
    hasValorizationConfirmed: false,
    pickupActorId: null,
    ...overrides,
  };
}

/** Historial de un lote retirado y pendiente de recepción. */
const AWAITING_RECEPTION = facts({
  hasSeparated: true,
  hasDeliveryDeclared: true,
  hasPickupConfirmed: true,
  pickupActorId: COLLECTOR,
});

/** Historial de un lote recibido, con destino registrado y sin confirmar. */
const DESTINATION_RECORDED = facts({
  hasSeparated: true,
  hasDeliveryDeclared: true,
  hasPickupConfirmed: true,
  hasReceptionConfirmed: true,
  hasDestinationRecorded: true,
  pickupActorId: COLLECTOR,
});

function viewer(
  profileId: string,
  role: UserRole,
  options: {
    isOwner?: boolean;
    assignedRoles?: readonly LotParticipantRole[];
  } = {},
): Viewer {
  return {
    profileId,
    role,
    isOwner: options.isOwner ?? false,
    assignedRoles: options.assignedRoles ?? [],
  };
}

const owner = () => viewer(MERCHANT, "merchant", { isOwner: true });
const assignedCollector = () =>
  viewer(COLLECTOR, "collector", { assignedRoles: ["collector"] });
const assignedReceiver = (id = RECEIVER) =>
  viewer(id, "receiver", { assignedRoles: ["receiver"] });

const ALL_ACTIONS: readonly LotAction[] = [
  "declare-lot",
  "mark-separated",
  "declare-delivery",
  "confirm-pickup",
  "confirm-reception",
  "reject-reception",
  "record-destination",
  "confirm-valorization",
];

describe("un comerciante no verifica su propio lote", () => {
  it("puede declarar, separar y declarar la entrega", () => {
    expect(canAttempt("declare-lot", owner(), facts())).toBe(true);
    expect(canAttempt("mark-separated", owner(), facts())).toBe(true);
    expect(
      canAttempt("declare-delivery", owner(), facts({ hasSeparated: true })),
    ).toBe(true);
  });

  it("no puede confirmar el retiro ni la recepción", () => {
    expect(canAttempt("confirm-pickup", owner(), AWAITING_RECEPTION)).toBe(false);
    expect(canAttempt("confirm-reception", owner(), AWAITING_RECEPTION)).toBe(
      false,
    );
  });

  it("tampoco si alguien le hubiera creado una asignación", () => {
    // Este es el caso que importa: tener la asignación no basta. La regla la
    // impone ecoria.require_assignment(), que rechaza al declarante aunque
    // exista la fila en lot_assignments.
    const ownerWithAssignment = viewer(MERCHANT, "merchant", {
      isOwner: true,
      assignedRoles: ["collector", "receiver"],
    });
    expect(
      denyReason("confirm-pickup", ownerWithAssignment, AWAITING_RECEPTION)?.code,
    ).toBe("rol-incorrecto");
  });

  it("no puede registrar destino ni confirmar aprovechamiento", () => {
    expect(canAttempt("record-destination", owner(), DESTINATION_RECORDED)).toBe(
      false,
    );
    expect(
      canAttempt("confirm-valorization", owner(), DESTINATION_RECORDED),
    ).toBe(false);
  });

  it("no puede separar un lote ajeno", () => {
    const otherMerchant = viewer("otro-puesto", "merchant", { isOwner: false });
    expect(denyReason("mark-separated", otherMerchant, facts())?.code).toBe(
      "sin-asignacion",
    );
  });
});

describe("la recolección solo confirma el retiro", () => {
  it("puede confirmar el retiro de un lote asignado y entregado", () => {
    const declared = facts({ hasSeparated: true, hasDeliveryDeclared: true });
    expect(canAttempt("confirm-pickup", assignedCollector(), declared)).toBe(
      true,
    );
  });

  it("no puede confirmar el retiro sin asignación", () => {
    const unassigned = viewer(COLLECTOR, "collector");
    const declared = facts({ hasSeparated: true, hasDeliveryDeclared: true });
    expect(denyReason("confirm-pickup", unassigned, declared)?.code).toBe(
      "sin-asignacion",
    );
  });

  it("no puede confirmar el retiro de algo que no se declaró entregado", () => {
    expect(
      denyReason(
        "confirm-pickup",
        assignedCollector(),
        facts({ hasSeparated: true }),
      )?.code,
    ).toBe("etapa-anterior-pendiente");
  });

  it("no puede confirmar la recepción ni registrar destino", () => {
    expect(
      canAttempt("confirm-reception", assignedCollector(), AWAITING_RECEPTION),
    ).toBe(false);
    expect(
      canAttempt("record-destination", assignedCollector(), DESTINATION_RECORDED),
    ).toBe(false);
  });

  it("no puede declarar un lote", () => {
    expect(denyReason("declare-lot", assignedCollector(), facts())?.code).toBe(
      "rol-incorrecto",
    );
  });
});

describe("la recepción exige un actor distinto del retiro", () => {
  it("un receptor asignado puede confirmar lo que retiró otra persona", () => {
    expect(
      canAttempt("confirm-reception", assignedReceiver(), AWAITING_RECEPTION),
    ).toBe(true);
  });

  it("quien confirmó el retiro no puede confirmar la recepción", () => {
    // Una cadena de custodia con una sola firma no acredita nada, ni aunque
    // la misma persona tuviera los dos roles.
    const sameActor = viewer(COLLECTOR, "receiver", {
      assignedRoles: ["receiver"],
    });
    expect(
      denyReason("confirm-reception", sameActor, AWAITING_RECEPTION)?.code,
    ).toBe("mismo-actor-que-el-retiro");
  });

  it("otro receptor distinto sí puede", () => {
    expect(
      canAttempt(
        "confirm-reception",
        assignedReceiver(OTHER_RECEIVER),
        AWAITING_RECEPTION,
      ),
    ).toBe(true);
  });

  it("no se puede confirmar la recepción sin retiro confirmado", () => {
    const delivered = facts({ hasSeparated: true, hasDeliveryDeclared: true });
    expect(
      denyReason("confirm-reception", assignedReceiver(), delivered)?.code,
    ).toBe("etapa-anterior-pendiente");
  });
});

describe("registrar el destino no confirma el aprovechamiento", () => {
  it("con recepción confirmada se puede registrar el destino", () => {
    const received = facts({
      hasSeparated: true,
      hasDeliveryDeclared: true,
      hasPickupConfirmed: true,
      hasReceptionConfirmed: true,
      pickupActorId: COLLECTOR,
    });
    expect(canAttempt("record-destination", assignedReceiver(), received)).toBe(
      true,
    );
  });

  it("pero con la recepción confirmada y sin destino NO se puede aprovechar", () => {
    const received = facts({
      hasSeparated: true,
      hasDeliveryDeclared: true,
      hasPickupConfirmed: true,
      hasReceptionConfirmed: true,
      pickupActorId: COLLECTOR,
    });
    expect(
      denyReason("confirm-valorization", assignedReceiver(), received)?.code,
    ).toBe("destino-sin-registrar");
  });

  it("hacen falta las dos cosas: recepción confirmada y destino registrado", () => {
    expect(
      canAttempt(
        "confirm-valorization",
        assignedReceiver(),
        DESTINATION_RECORDED,
      ),
    ).toBe(true);
  });

  it("sin recepción confirmada no basta un destino registrado", () => {
    // No debería poder darse —el destino exige recepción— pero si el historial
    // llegara así, el aprovechamiento sigue bloqueado.
    const inconsistent = facts({
      hasSeparated: true,
      hasDeliveryDeclared: true,
      hasPickupConfirmed: true,
      hasDestinationRecorded: true,
      pickupActorId: COLLECTOR,
    });
    expect(
      denyReason("confirm-valorization", assignedReceiver(), inconsistent)?.code,
    ).toBe("etapa-anterior-pendiente");
  });

  it("no se confirma dos veces", () => {
    const done = facts({
      ...DESTINATION_RECORDED,
      hasValorizationConfirmed: true,
    });
    expect(
      denyReason("confirm-valorization", assignedReceiver(), done)?.code,
    ).toBe("ya-registrado");
  });
});

describe("un lote rechazado está terminado", () => {
  const rejected = facts({
    rejected: true,
    hasSeparated: true,
    hasDeliveryDeclared: true,
    hasPickupConfirmed: true,
    pickupActorId: COLLECTOR,
  });

  it("ninguna acción avanza, para ningún rol", () => {
    const viewers = [owner(), assignedCollector(), assignedReceiver()];
    for (const v of viewers) {
      for (const action of ALL_ACTIONS) {
        expect(
          denyReason(action, v, rejected)?.code,
          `${action} con rol ${v.role}`,
        ).toBe("lote-rechazado");
      }
    }
  });
});

describe("administración no participa en el ciclo de vida", () => {
  const admin = viewer(ADMIN, "admin");

  it("no puede ejecutar ninguna acción sobre un lote", () => {
    for (const action of ALL_ACTIONS) {
      expect(denyReason(action, admin, AWAITING_RECEPTION)?.code, action).toBe(
        "rol-incorrecto",
      );
    }
  });

  it("es la única que asigna contrapartes y roles", () => {
    expect(canAttemptAdmin("assign-participant", "admin")).toBe(true);
    expect(canAttemptAdmin("set-profile-role", "admin")).toBe(true);
    for (const role of ["merchant", "collector", "receiver"] as const) {
      expect(canAttemptAdmin("assign-participant", role), role).toBe(false);
      expect(canAttemptAdmin("set-profile-role", role), role).toBe(false);
    }
  });
});

describe("no todos ven todos los registros", () => {
  const lot = {
    createdBy: MERCHANT,
    assignedProfileIds: [COLLECTOR, RECEIVER] as const,
  };

  it("el declarante ve su lote", () => {
    expect(canViewLot({ profileId: MERCHANT, role: "merchant" }, lot)).toBe(
      true,
    );
  });

  it("los asignados ven el lote", () => {
    expect(canViewLot({ profileId: COLLECTOR, role: "collector" }, lot)).toBe(
      true,
    );
    expect(canViewLot({ profileId: RECEIVER, role: "receiver" }, lot)).toBe(true);
  });

  it("el rol por sí solo no alcanza", () => {
    // Un recolector sin asignación no ve el lote: la visibilidad exige rol
    // MÁS asignación para ese lote concreto.
    expect(
      canViewLot({ profileId: "otro-recolector", role: "collector" }, lot),
    ).toBe(false);
    expect(
      canViewLot({ profileId: "otro-receptor", role: "receiver" }, lot),
    ).toBe(false);
  });

  it("otro comerciante no ve lotes ajenos", () => {
    expect(
      canViewLot({ profileId: "otro-puesto", role: "merchant" }, lot),
    ).toBe(false);
  });

  it("administración ve todo", () => {
    expect(canViewLot({ profileId: ADMIN, role: "admin" }, lot)).toBe(true);
  });
});

describe("el destino tras iniciar sesión no sale del sitio", () => {
  it("acepta rutas del panel", () => {
    expect(safeNextPath("/panel")).toBe("/panel");
    expect(safeNextPath("/panel/lotes")).toBe("/panel/lotes");
    expect(safeNextPath("/panel/lotes/abc?x=1")).toBe("/panel/lotes/abc?x=1");
  });

  it("rechaza direcciones absolutas", () => {
    expect(safeNextPath("https://otro-sitio.test/robo")).toBe("/panel");
    expect(safeNextPath("http://otro-sitio.test")).toBe("/panel");
  });

  it("rechaza las formas que empiezan por barra pero salen del sitio", () => {
    // Las dos pasarían un `startsWith("/")` ingenuo.
    expect(safeNextPath("//otro-sitio.test/robo")).toBe("/panel");
    expect(safeNextPath("/\\otro-sitio.test/robo")).toBe("/panel");
  });

  it("rechaza rutas internas fuera del panel", () => {
    expect(safeNextPath("/")).toBe("/panel");
    expect(safeNextPath("/demo")).toBe("/panel");
    expect(safeNextPath("/paneles-falsos")).toBe("/panel");
  });

  it("rechaza lo vacío y lo que no es texto", () => {
    expect(safeNextPath("")).toBe("/panel");
    expect(safeNextPath(null)).toBe("/panel");
    expect(safeNextPath(undefined)).toBe("/panel");
  });
});
