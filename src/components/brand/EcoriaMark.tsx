type EcoriaMarkProps = {
  className?: string;
  /** Variante de color: sobre fondo claro u oscuro. */
  tone?: "dark" | "light";
};

/**
 * Isotipo ECORIA.
 *
 * Construcción: un arco circular abierto (circularidad y proceso) cuyo extremo
 * se convierte en la punta de una hoja (naturaleza y transformación). El vacío
 * del arco representa el residuo que todavía no se aprovecha.
 *
 * Diseñado sobre una retícula de 32 px para mantenerse legible a 20 px.
 */
export function EcoriaMark({ className, tone = "dark" }: EcoriaMarkProps) {
  const ring = tone === "light" ? "#72A985" : "#123D2A";
  const leaf = tone === "light" ? "#DCEFE2" : "#247A4A";
  const vein = tone === "light" ? "#247A4A" : "#DCEFE2";

  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      role="img"
      aria-label="ECORIA"
      fill="none"
    >
      {/* Arco abierto: el ciclo que aún no se cierra */}
      <path
        d="M26.4 9.8A12 12 0 1 0 28 16"
        stroke={ring}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Hoja / semilla */}
      <path
        d="M16 7.2c4.6 3 6 7.6 4.3 11.6-1 2.3-2.6 3.8-4.3 5-1.7-1.2-3.3-2.7-4.3-5C10 14.8 11.4 10.2 16 7.2Z"
        fill={leaf}
      />
      {/* Nervadura */}
      <path
        d="M16 10.4v10.9"
        stroke={vein}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
