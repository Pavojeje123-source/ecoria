/**
 * Visual del caso piloto.
 *
 * Esquema deliberadamente abstracto: anillos de proximidad y una trama de
 * puestos alrededor de un punto de referencia. No es un mapa ni pretende
 * representar coordenadas o calles reales del Mercado Campesino.
 */
export function PilotVisual({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 320"
      className={className}
      fill="none"
      role="img"
      aria-label="Esquema abstracto del área de estudio: anillos de proximidad y una trama de puestos alrededor de un punto de referencia"
    >
      <defs>
        <radialGradient id="pv-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#72A985" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#72A985" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="160" cy="160" r="150" fill="url(#pv-glow)" />

      {/* Anillos de proximidad */}
      {[56, 92, 128].map((r, i) => (
        <circle
          key={r}
          cx="160"
          cy="160"
          r={r}
          stroke="#DCEFE2"
          strokeOpacity={0.9 - i * 0.22}
          strokeWidth="1.2"
          strokeDasharray={i === 2 ? "3 6" : undefined}
        />
      ))}

      {/* Ejes radiales */}
      <g stroke="#DCEFE2" strokeOpacity="0.4" strokeWidth="1">
        <path d="M160 22v276M22 160h276" />
        <path d="M62 62 258 258M258 62 62 258" />
      </g>

      {/* Trama de puestos */}
      <g>
        {[
          [112, 112],
          [160, 100],
          [208, 112],
          [100, 160],
          [220, 160],
          [112, 208],
          [160, 220],
          [208, 208],
        ].map(([x, y], i) => (
          <rect
            key={`${x}-${y}`}
            x={x - 11}
            y={y - 8}
            width="22"
            height="16"
            rx="3"
            fill="#DCEFE2"
            fillOpacity={i % 3 === 0 ? 0.28 : 0.16}
            stroke="#72A985"
            strokeOpacity="0.5"
            strokeWidth="1"
          />
        ))}
      </g>

      {/* Punto de referencia */}
      <g transform="translate(160 160)">
        <circle r="26" fill="#123D2A" />
        <circle
          r="26"
          stroke="#72A985"
          strokeOpacity="0.6"
          strokeWidth="1.2"
        />
        <g transform="translate(-9 -11)" stroke="#DCEFE2" strokeWidth="1.5">
          <path
            d="M9 21s-6.2-5.7-6.2-10.4a6.2 6.2 0 1 1 12.4 0C15.2 15.3 9 21 9 21Z"
            strokeLinejoin="round"
          />
          <circle cx="9" cy="10" r="2.2" />
        </g>
      </g>

      <text
        x="160"
        y="306"
        textAnchor="middle"
        className="fill-sage font-mono text-[10px] tracking-[0.22em]"
      >
        ÁREA DE ESTUDIO
      </text>
    </svg>
  );
}
