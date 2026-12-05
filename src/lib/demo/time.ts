import type { DemoTimestamp } from "./types";

const MONTHS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
] as const;

function pad(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

/**
 * Crea una marca temporal con su etiqueta ya formateada.
 *
 * Se llama únicamente desde manejadores de eventos, es decir, siempre en el
 * navegador y después de la hidratación. El formato se construye a mano en
 * lugar de con `Intl` para que no dependa de la configuración del entorno.
 */
export function createTimestamp(now: Date = new Date()): DemoTimestamp {
  const label = `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()} · ${pad(
    now.getHours(),
  )}:${pad(now.getMinutes())}`;

  return { iso: now.toISOString(), label };
}

/** Marca temporal fija, para los datos sembrados de la demostración. */
export function fixedTimestamp(iso: string, label: string): DemoTimestamp {
  return { iso, label };
}
