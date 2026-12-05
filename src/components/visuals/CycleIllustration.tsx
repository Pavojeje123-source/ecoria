/**
 * Ilustración principal: el recorrido de un residuo orgánico hacia un recurso.
 *
 * Construida íntegramente en SVG con animaciones CSS (sin JavaScript ni
 * imágenes externas), para que el hero siga siendo un Server Component y no
 * añada peso al cliente. Las animaciones se desactivan solas cuando el sistema
 * pide movimiento reducido.
 */
export function CycleIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 480"
      className={className}
      fill="none"
      role="img"
      aria-labelledby="cycle-title cycle-desc"
    >
      <title id="cycle-title">
        Ciclo de aprovechamiento de residuos orgánicos
      </title>
      <desc id="cycle-desc">
        Diagrama circular de tres etapas: el residuo orgánico se separa en su
        origen, se conecta con quien puede recibirlo y se transforma en un
        recurso aprovechable.
      </desc>

      <defs>
        <radialGradient id="cy-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#DCEFE2" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#DCEFE2" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#DCEFE2" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cy-arc-1" x1="240" y1="90" x2="370" y2="315">
          <stop offset="0%" stopColor="#E99A45" />
          <stop offset="100%" stopColor="#72A985" />
        </linearGradient>
        <linearGradient id="cy-arc-2" x1="370" y1="315" x2="110" y2="315">
          <stop offset="0%" stopColor="#72A985" />
          <stop offset="100%" stopColor="#247A4A" />
        </linearGradient>
        <linearGradient id="cy-arc-3" x1="110" y1="315" x2="240" y2="90">
          <stop offset="0%" stopColor="#247A4A" />
          <stop offset="100%" stopColor="#123D2A" />
        </linearGradient>
      </defs>

      {/* Halo de fondo */}
      <circle
        cx="240"
        cy="240"
        r="215"
        fill="url(#cy-glow)"
        className="animate-breathe origin-center"
      />

      {/* Anillo exterior punteado */}
      <circle
        cx="240"
        cy="240"
        r="198"
        stroke="#123D2A"
        strokeOpacity="0.12"
        strokeWidth="1"
        strokeDasharray="2 7"
      />

      {/* Trayecto base del ciclo */}
      <circle
        cx="240"
        cy="240"
        r="150"
        stroke="#123D2A"
        strokeOpacity="0.1"
        strokeWidth="1.5"
      />

      {/* Tres tramos del ciclo, con flujo animado */}
      <g strokeWidth="2.5" strokeLinecap="round">
        <path
          d="M240 90A150 150 0 0 1 369.9 315"
          stroke="url(#cy-arc-1)"
          strokeDasharray="7 17"
          className="animate-flow"
        />
        <path
          d="M369.9 315A150 150 0 0 1 110.1 315"
          stroke="url(#cy-arc-2)"
          strokeDasharray="7 17"
          className="animate-flow [animation-delay:-0.9s]"
        />
        <path
          d="M110.1 315A150 150 0 0 1 240 90"
          stroke="url(#cy-arc-3)"
          strokeDasharray="7 17"
          className="animate-flow [animation-delay:-1.8s]"
        />
      </g>

      {/* ── Nodo 1 · Residuo orgánico ───────────────────────────── */}
      <g transform="translate(240 90)">
        <circle r="44" fill="#FFFFFF" />
        <circle r="44" stroke="#123D2A" strokeOpacity="0.12" />
        <g transform="translate(-16 -16)">
          {/* Fruta con hoja y pedúnculo */}
          <path
            d="M16 12c5.4 0 9 3.9 9 8.8 0 4.8-4 8.2-9 8.2s-9-3.4-9-8.2C7 15.9 10.6 12 16 12Z"
            fill="#E99A45"
            fillOpacity="0.9"
          />
          <path
            d="M16 12V6"
            stroke="#123D2A"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M16 8.4c3.1-2.6 6.4-1.9 7.6-1.2-1 2.8-4.3 4.3-7.6 1.2Z"
            fill="#247A4A"
          />
        </g>
        <text
          y="-62"
          textAnchor="middle"
          className="fill-forest font-mono text-[11px] tracking-[0.16em]"
        >
          ORGÁNICO
        </text>
      </g>

      {/* ── Nodo 2 · Separación ─────────────────────────────────── */}
      <g transform="translate(369.9 315)">
        <circle r="44" fill="#FFFFFF" />
        <circle r="44" stroke="#123D2A" strokeOpacity="0.12" />
        <g transform="translate(-16 -16)">
          <path
            d="M16 4v24"
            stroke="#123D2A"
            strokeOpacity="0.3"
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
          <path
            d="M3 11h9v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V11Z"
            fill="#DCEFE2"
            stroke="#247A4A"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M20 11h9v12a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2V11Z"
            stroke="#68756C"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M5 8h5M22 8h5"
            stroke="#123D2A"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
        <text
          y="66"
          textAnchor="middle"
          className="fill-forest font-mono text-[11px] tracking-[0.16em]"
        >
          SEPARADO
        </text>
      </g>

      {/* ── Nodo 3 · Recurso ────────────────────────────────────── */}
      <g transform="translate(110.1 315)">
        <circle r="44" fill="#FFFFFF" />
        <circle r="44" stroke="#123D2A" strokeOpacity="0.12" />
        <g transform="translate(-16 -16)">
          <path
            d="M4 24h24"
            stroke="#123D2A"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M16 24V11"
            stroke="#247A4A"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M16 16c-3.2 0-5.8-2.6-5.8-5.8 3.2 0 5.8 2.6 5.8 5.8Z"
            fill="#247A4A"
          />
          <path
            d="M16 14c0-3.2 2.6-5.8 5.8-5.8 0 3.2-2.6 5.8-5.8 5.8Z"
            fill="#72A985"
          />
        </g>
        <text
          y="66"
          textAnchor="middle"
          className="fill-forest font-mono text-[11px] tracking-[0.16em]"
        >
          RECURSO
        </text>
      </g>

      {/* Centro */}
      <g transform="translate(240 240)">
        <circle r="56" fill="#F8FAF5" />
        <circle r="56" stroke="#123D2A" strokeOpacity="0.08" />
        <g transform="translate(-16 -22)">
          <path
            d="M26.4 9.8A12 12 0 1 0 28 16"
            stroke="#123D2A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M16 7.2c4.6 3 6 7.6 4.3 11.6-1 2.3-2.6 3.8-4.3 5-1.7-1.2-3.3-2.7-4.3-5C10 14.8 11.4 10.2 16 7.2Z"
            fill="#247A4A"
          />
          <path
            d="M16 10.4v10.9"
            stroke="#DCEFE2"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
        <text
          y="30"
          textAnchor="middle"
          className="fill-muted font-mono text-[9.5px] tracking-[0.2em]"
        >
          CICLO
        </text>
      </g>
    </svg>
  );
}
