/**
 * Modelo de dominio del Pasaporte ECORIA.
 *
 * Es un prototipo de demostración: vive en memoria y no se persiste en ningún
 * sitio. Aun así, los tipos se definen con el rigor que necesitaría un sistema
 * real, porque el valor de la propuesta está justamente en no confundir estados
 * ni cantidades.
 */

/** Las cinco etapas del recorrido de un lote. El orden importa. */
export const STAGES = [
  "generado",
  "separado",
  "entregado",
  "recibido",
  "aprovechado",
] as const;

export type Stage = (typeof STAGES)[number];

/**
 * Estado de una etapa.
 *
 * La distinción entre `registrado` y `confirmado` es deliberada: `registrado`
 * es lo que alguien declara sobre su propia acción; `confirmado` es lo que una
 * contraparte verifica. Nunca deben mostrarse como equivalentes.
 */
export type StageStatus = "pendiente" | "registrado" | "confirmado";

/** Quién puede responsabilizarse de una etapa. Todos ficticios en la demo. */
export type ActorRole = "comerciante" | "recoleccion" | "receptor";

/** Unidades reales de un puesto de mercado. No todos tienen balanza. */
export type Unit = "kg" | "bolsas" | "canastos";

/**
 * Cómo se obtuvo la cantidad.
 *
 * Nunca se mezclan estimaciones con pesajes: son datos de calidad distinta y
 * la interfaz los distingue siempre.
 */
export type MeasurementKind = "estimada" | "pesada";

export type Quantity = {
  value: number;
  unit: Unit;
  kind: MeasurementKind;
};

export type WasteType = "frutas" | "verduras" | "mixto" | "otros";

/** Destinos posibles. Categorías genéricas: no nombramos organizaciones. */
export type DestinationKind =
  | "compostaje"
  | "alimentacion-animal"
  | "biodigestion"
  | "otro";

export type Destination = {
  kind: DestinationKind;
  /** Descripción libre del destino, escrita por quien recibe. */
  note: string;
};

/** Marca temporal con su etiqueta ya formateada. */
export type DemoTimestamp = {
  /** Útil para ordenar y para una futura persistencia. */
  iso: string;
  /**
   * Texto ya formateado en el momento de crearse.
   *
   * Se guarda formateado a propósito: así el render nunca depende de la zona
   * horaria ni del `Intl` del entorno, y el HTML del servidor coincide
   * exactamente con el del navegador.
   */
  label: string;
};

/**
 * Lo ocurrido en una etapa.
 *
 * La evidencia pendiente no se almacena aquí: se deriva del estado completo
 * del lote en `rules.ts`, para que nunca quede un texto desactualizado
 * contradiciendo los datos.
 */
export type StageRecord = {
  status: StageStatus;
  at: DemoTimestamp | null;
  /** Quién confirmó o declaró la etapa. Null mientras está pendiente. */
  actorRole: ActorRole | null;
  /** Nombre ficticio del actor, siempre identificado como demostración. */
  actorLabel: string | null;
  /** Dato concreto aportado en esta etapa, si hay alguno. */
  info: string | null;
};

export type BatchRejection = {
  at: DemoTimestamp;
  reason: string;
  actorLabel: string;
};

export type Batch = {
  /** Identificador legible, del estilo ECO-DEMO-0001. */
  id: string;
  createdAt: DemoTimestamp;
  wasteType: WasteType;
  /** Cantidad declarada por quien genera el residuo. */
  declared: Quantity;
  /**
   * Cantidad registrada por quien recibe.
   *
   * Puede diferir de la declarada, y esa diferencia es información valiosa:
   * no se corrige ni se oculta.
   */
  received: Quantity | null;
  destination: Destination | null;
  stages: Record<Stage, StageRecord>;
  /** Si la recepción fue rechazada, el recorrido termina aquí. */
  rejection: BatchRejection | null;
};

export type DemoState = {
  batches: Batch[];
  /** Contador para generar identificadores legibles y estables. */
  nextSequence: number;
  /** Lote abierto en la vista de pasaporte. */
  selectedBatchId: string | null;
};
