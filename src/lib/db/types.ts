/**
 * Espejo en TypeScript de los tipos enumerados de PostgreSQL.
 *
 * La fuente de verdad son las migraciones de `supabase/migrations/`. Estos
 * tipos existen para que el editor y el compilador detecten un valor inválido
 * antes de enviarlo, no para definir el dominio: si estas uniones y los `enum`
 * de la base se separan, **la base gana**, y lo que está mal es este archivo.
 *
 * Cuando el esquema se aplique, `npx supabase gen types typescript` genera
 * esto a partir de la base y conviene sustituirlo por lo generado.
 */

/** `public.user_role` */
export type UserRole = "merchant" | "collector" | "receiver" | "admin";

/** `public.lot_participant_role` */
export type LotParticipantRole = "collector" | "receiver";

/** `public.waste_type` */
export type WasteType = "frutas" | "verduras" | "mixto" | "otros";

/** `public.quantity_unit` — nunca se convierten entre sí. */
export type QuantityUnit = "kg" | "bolsas" | "canastos";

/** `public.measurement_kind` — una estimación no es un pesaje. */
export type MeasurementKind = "estimada" | "pesada";

/** `public.destination_kind` — categorías genéricas, sin organizaciones reales. */
export type DestinationKind =
  | "compostaje"
  | "alimentacion-animal"
  | "biodigestion"
  | "otro";

/** `public.stage_status` */
export type StageStatus = "pendiente" | "registrado" | "confirmado";

/** `public.lot_event_type` */
export type LotEventType =
  | "lot_created"
  | "separated"
  | "delivery_declared"
  | "pickup_confirmed"
  | "reception_confirmed"
  | "reception_rejected"
  | "destination_recorded"
  | "valorization_confirmed";

/** Las cinco etapas, en orden. Coincide con `current_stage` de `lot_state`. */
export const LOT_STAGES = [
  "generado",
  "separado",
  "entregado",
  "recibido",
  "aprovechado",
] as const;

export type LotStage = (typeof LOT_STAGES)[number];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  merchant: "Puesto del mercado",
  collector: "Recolección",
  receiver: "Receptor",
  admin: "Administración",
};
