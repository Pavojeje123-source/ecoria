import type {
  ActorRole,
  DestinationKind,
  MeasurementKind,
  Stage,
  StageStatus,
  Unit,
  WasteType,
} from "./types";

export const STAGE_LABELS: Record<Stage, string> = {
  generado: "Generado",
  separado: "Separado",
  entregado: "Entregado",
  recibido: "Recibido",
  aprovechado: "Aprovechado",
};

/** Qué significa cada etapa, en lenguaje cotidiano. */
export const STAGE_DESCRIPTIONS: Record<Stage, string> = {
  generado: "El residuo apareció en el puesto y quedó anotado.",
  separado: "Se apartó de los materiales secos en un recipiente aparte.",
  entregado: "Salió del puesto hacia quien lo recoge.",
  recibido: "Alguien lo recibió y anotó cuánto llegó realmente.",
  aprovechado: "Se confirmó que tuvo un destino de aprovechamiento.",
};

export const STATUS_LABELS: Record<StageStatus, string> = {
  pendiente: "Pendiente",
  registrado: "Registrado",
  confirmado: "Confirmado",
};

/** Qué respalda cada estado. Explicarlo evita leer de más en los datos. */
export const STATUS_MEANINGS: Record<StageStatus, string> = {
  pendiente: "Todavía no ocurrió.",
  registrado: "Lo declaró quien realizó la acción. Sin verificar por un tercero.",
  confirmado: "Una contraparte lo verificó y aportó el dato que faltaba.",
};

export const ACTOR_LABELS: Record<ActorRole, string> = {
  comerciante: "Comerciante",
  recoleccion: "Personal de recolección",
  receptor: "Receptor",
};

export const WASTE_TYPE_LABELS: Record<WasteType, string> = {
  frutas: "Restos de frutas",
  verduras: "Restos de verduras",
  mixto: "Frutas y verduras juntas",
  otros: "Otros restos orgánicos",
};

export const UNIT_LABELS: Record<Unit, { singular: string; plural: string }> = {
  kg: { singular: "kilo", plural: "kilos" },
  bolsas: { singular: "bolsa", plural: "bolsas" },
  canastos: { singular: "canasto", plural: "canastos" },
};

export const MEASUREMENT_LABELS: Record<MeasurementKind, string> = {
  estimada: "A ojo",
  pesada: "Pesado en balanza",
};

export const DESTINATION_LABELS: Record<DestinationKind, string> = {
  compostaje: "Compostaje",
  "alimentacion-animal": "Alimentación animal",
  biodigestion: "Biodigestión",
  otro: "Otro destino",
};

/** Formatea una cantidad sin mezclar nunca unidades distintas. */
export function formatQuantity(value: number, unit: Unit): string {
  const labels = UNIT_LABELS[unit];
  const noun = value === 1 ? labels.singular : labels.plural;
  // Coma decimal, como se escribe en Bolivia.
  const shown = Number.isInteger(value)
    ? String(value)
    : value.toFixed(1).replace(".", ",");
  return `${shown} ${noun}`;
}
