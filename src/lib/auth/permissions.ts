/**
 * Espejo en el cliente de las reglas de autorización de PostgreSQL.
 *
 * **Esto no autoriza nada.** Las reglas reales están en las funciones
 * `SECURITY DEFINER` y las políticas RLS de `supabase/migrations/`. Cualquiera
 * puede enviar la petición que quiera sin pasar por este archivo; lo único que
 * la detiene es la base de datos.
 *
 * Entonces, ¿para qué existe? Para no ofrecer un botón que vaya a fallar. Un
 * comerciante no debería ver «Confirmar recepción» en su propio lote y
 * descubrir al pulsarlo que no puede. Eso es experiencia de usuario, y
 * nombrar la función `canAttempt` en lugar de `can` es deliberado: concede
 * permiso para *intentarlo*, no para hacerlo.
 *
 * El riesgo de un espejo es que se separe del original. Por eso
 * `tests/permissions.test.ts` fija este archivo a la misma tabla de casos que
 * documenta `docs/database.md` §3 y §4: si alguien cambia una regla aquí sin
 * cambiarla en el SQL, la prueba sigue pasando —no hay base contra la que
 * comprobar— pero la tabla del test queda como el registro escrito de lo que
 * ambos lados deben decir.
 */

import type { LotParticipantRole, UserRole } from "@/lib/db/types";

export type LotAction =
  | "declare-lot"
  | "mark-separated"
  | "declare-delivery"
  | "confirm-pickup"
  | "confirm-reception"
  | "reject-reception"
  | "record-destination"
  | "confirm-valorization";

export type AdminAction = "assign-participant" | "set-profile-role";

/**
 * Lo que el historial del lote dice hoy.
 *
 * Son hechos, no una etapa: la etapa se deriva de ellos. Se construyen desde
 * la vista `public.lot_state`, que a su vez los deriva de `lot_events`.
 */
export type LotFacts = {
  rejected: boolean;
  hasSeparated: boolean;
  hasDeliveryDeclared: boolean;
  hasPickupConfirmed: boolean;
  hasReceptionConfirmed: boolean;
  hasDestinationRecorded: boolean;
  hasValorizationConfirmed: boolean;
  /**
   * Quién confirmó el retiro, si alguien lo hizo.
   *
   * Hace falta porque la recepción exige una persona distinta: una cadena de
   * custodia con una sola firma no acredita nada.
   */
  pickupActorId: string | null;
};

export type Viewer = {
  profileId: string;
  role: UserRole;
  /** Si este perfil declaró el lote. */
  isOwner: boolean;
  /** Asignaciones de este perfil sobre este lote. Vacío es lo normal. */
  assignedRoles: readonly LotParticipantRole[];
};

export type Denial = {
  /** Estable, para la interfaz. */
  code:
    | "rol-incorrecto"
    | "sin-asignacion"
    | "es-el-declarante"
    | "lote-rechazado"
    | "etapa-anterior-pendiente"
    | "ya-registrado"
    | "mismo-actor-que-el-retiro"
    | "destino-sin-registrar";
  /** Redactado para quien lo lee, no para el registro de errores. */
  message: string;
};

const DENIALS: Record<Denial["code"], string> = {
  "rol-incorrecto": "Esta acción corresponde a otro rol.",
  "sin-asignacion": "No tienes este lote asignado.",
  "es-el-declarante":
    "Quien declara un lote no puede confirmar su retiro ni su recepción.",
  "lote-rechazado": "El lote fue rechazado en recepción y ya no avanza.",
  "etapa-anterior-pendiente": "Falta completar la etapa anterior.",
  "ya-registrado": "Esto ya estaba registrado.",
  "mismo-actor-que-el-retiro":
    "La recepción debe confirmarla alguien distinto de quien confirmó el retiro.",
  "destino-sin-registrar":
    "Primero hay que registrar a dónde fue el material.",
};

function deny(code: Denial["code"]): Denial {
  return { code, message: DENIALS[code] };
}

/** Quién declara y separa: el puesto, y solo en sus propios lotes. */
function checkOwnerMerchant(viewer: Viewer): Denial | null {
  if (viewer.role !== "merchant") return deny("rol-incorrecto");
  if (!viewer.isOwner) return deny("sin-asignacion");
  return null;
}

/**
 * Quién confirma: una contraparte asignada que **no** sea el declarante.
 *
 * Las dos condiciones son independientes. Tener el rol no basta sin
 * asignación, y tener la asignación no basta si eres quien declaró el lote.
 */
function checkAssignedCounterparty(
  viewer: Viewer,
  role: LotParticipantRole,
): Denial | null {
  const expectedUserRole: UserRole = role;
  if (viewer.role !== expectedUserRole) return deny("rol-incorrecto");
  if (!viewer.assignedRoles.includes(role)) return deny("sin-asignacion");
  if (viewer.isOwner) return deny("es-el-declarante");
  return null;
}

/**
 * Por qué no se puede hacer esta acción, o `null` si sí se puede.
 *
 * El orden de las comprobaciones importa: primero quién eres, después el
 * estado del lote. Así el mensaje habla de lo más general primero.
 */
export function denyReason(
  action: LotAction,
  viewer: Viewer,
  facts: LotFacts,
): Denial | null {
  // Un lote rechazado está terminado. Se comprueba antes que nada excepto el
  // rechazo mismo, que ya no es alcanzable porque exige recepción sin resolver.
  if (facts.rejected) return deny("lote-rechazado");

  switch (action) {
    case "declare-lot": {
      // No depende de ningún lote: solo del rol.
      return viewer.role === "merchant" ? null : deny("rol-incorrecto");
    }

    case "mark-separated": {
      const who = checkOwnerMerchant(viewer);
      if (who) return who;
      if (facts.hasSeparated) return deny("ya-registrado");
      return null;
    }

    case "declare-delivery": {
      const who = checkOwnerMerchant(viewer);
      if (who) return who;
      if (!facts.hasSeparated) return deny("etapa-anterior-pendiente");
      if (facts.hasDeliveryDeclared) return deny("ya-registrado");
      return null;
    }

    case "confirm-pickup": {
      const who = checkAssignedCounterparty(viewer, "collector");
      if (who) return who;
      if (!facts.hasDeliveryDeclared) return deny("etapa-anterior-pendiente");
      if (facts.hasPickupConfirmed) return deny("ya-registrado");
      return null;
    }

    case "confirm-reception": {
      const who = checkAssignedCounterparty(viewer, "receiver");
      if (who) return who;
      if (!facts.hasPickupConfirmed) return deny("etapa-anterior-pendiente");
      if (facts.hasReceptionConfirmed) return deny("ya-registrado");
      if (facts.pickupActorId === viewer.profileId) {
        return deny("mismo-actor-que-el-retiro");
      }
      return null;
    }

    case "reject-reception": {
      const who = checkAssignedCounterparty(viewer, "receiver");
      if (who) return who;
      if (!facts.hasPickupConfirmed) return deny("etapa-anterior-pendiente");
      if (facts.hasReceptionConfirmed) return deny("ya-registrado");
      return null;
    }

    case "record-destination": {
      const who = checkAssignedCounterparty(viewer, "receiver");
      if (who) return who;
      if (!facts.hasReceptionConfirmed) return deny("etapa-anterior-pendiente");
      if (facts.hasDestinationRecorded) return deny("ya-registrado");
      return null;
    }

    case "confirm-valorization": {
      const who = checkAssignedCounterparty(viewer, "receiver");
      if (who) return who;
      // La regla central del Pasaporte, y las dos condiciones son distintas:
      // la recepción la confirma la contraparte, el destino lo registra. Haber
      // registrado el destino no avanza la etapa por sí solo.
      if (!facts.hasReceptionConfirmed) return deny("etapa-anterior-pendiente");
      if (!facts.hasDestinationRecorded) return deny("destino-sin-registrar");
      if (facts.hasValorizationConfirmed) return deny("ya-registrado");
      return null;
    }
  }
}

export function canAttempt(
  action: LotAction,
  viewer: Viewer,
  facts: LotFacts,
): boolean {
  return denyReason(action, viewer, facts) === null;
}

/** Solo administración asigna contrapartes y cambia roles. */
export function canAttemptAdmin(action: AdminAction, role: UserRole): boolean {
  void action;
  return role === "admin";
}

/**
 * Espejo de `ecoria.can_view_lot`.
 *
 * Dueño, asignado o administración. Nadie más, y el rol por sí solo no
 * alcanza: un recolector sin asignación no ve el lote.
 */
export function canViewLot(
  viewer: { profileId: string; role: UserRole },
  lot: { createdBy: string; assignedProfileIds: readonly string[] },
): boolean {
  if (viewer.role === "admin") return true;
  if (lot.createdBy === viewer.profileId) return true;
  return lot.assignedProfileIds.includes(viewer.profileId);
}
