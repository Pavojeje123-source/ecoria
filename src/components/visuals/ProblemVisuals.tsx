/**
 * Visual A — residuos mezclados.
 *
 * Materia orgánica y materiales secos en una misma bolsa, dibujados en tonos
 * apagados: nada se distingue, nada se puede recuperar con facilidad.
 */
export function MixedWasteVisual({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 210"
      className={className}
      fill="none"
      role="img"
      aria-label="Bolsa con residuos orgánicos y materiales secos mezclados entre sí"
    >
      {/* Bolsa */}
      <path
        d="M104 56c-10 0-16 7-18 17l-12 92c-1.4 11 5 19 16 19h140c11 0 17.4-8 16-19l-12-92c-2-10-8-17-18-17H104Z"
        fill="#FFFFFF"
        stroke="#68756C"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      {/* Nudo */}
      <path
        d="M118 56c6-14 16-20 24-20-3 8-3 14 0 20M202 56c-6-14-16-20-24-20 3 8 3 14 0 20"
        stroke="#68756C"
        strokeOpacity="0.45"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Contenido mezclado, en tonos apagados */}
      <g opacity="0.85">
        {/* Hoja */}
        <path
          d="M104 104c10 4 13 12 9 20-7 1-13-5-9-20Z"
          fill="#72A985"
          fillOpacity="0.55"
        />
        {/* Cáscara */}
        <path
          d="M128 140c14-2 24-10 27-21"
          stroke="#E99A45"
          strokeOpacity="0.6"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* Botella (material seco) */}
        <rect
          x="178"
          y="96"
          width="17"
          height="42"
          rx="5"
          fill="#68756C"
          fillOpacity="0.22"
          stroke="#68756C"
          strokeOpacity="0.5"
          strokeWidth="1.4"
        />
        <path
          d="M183 96v-7h7v7"
          stroke="#68756C"
          strokeOpacity="0.5"
          strokeWidth="1.4"
        />
        {/* Papel arrugado (material seco) */}
        <path
          d="M206 150l11-9 13 5-4 13-13 3-7-12Z"
          fill="#68756C"
          fillOpacity="0.18"
          stroke="#68756C"
          strokeOpacity="0.5"
          strokeWidth="1.4"
        />
        {/* Resto de fruta */}
        <circle cx="152" cy="108" r="11" fill="#E99A45" fillOpacity="0.45" />
        <path
          d="M152 97v-6"
          stroke="#68756C"
          strokeOpacity="0.55"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Hojas sueltas */}
        <path
          d="M112 168c8-3 14 0 16 6-7 3-14 1-16-6Z"
          fill="#72A985"
          fillOpacity="0.45"
        />
        <path
          d="M240 118c-8 2-11 7-9 13 7-1 11-6 9-13Z"
          fill="#72A985"
          fillOpacity="0.4"
        />
        {/* Envoltorio */}
        <path
          d="M164 152h30l-6 10h-30l6-10Z"
          fill="#68756C"
          fillOpacity="0.16"
          stroke="#68756C"
          strokeOpacity="0.45"
          strokeWidth="1.3"
        />
      </g>
    </svg>
  );
}

/**
 * Visual B — oportunidad perdida.
 *
 * El mismo material intenta llegar a un destino de aprovechamiento, pero el
 * trayecto se interrumpe: el recurso final queda solo esbozado.
 */
export function LostOpportunityVisual({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 210"
      className={className}
      fill="none"
      role="img"
      aria-label="El material mezclado intenta llegar a un destino de aprovechamiento, pero el trayecto se interrumpe y el recurso final queda sin concretarse"
    >
      {/* Origen: masa indiferenciada */}
      <g>
        <circle
          cx="62"
          cy="105"
          r="38"
          fill="#68756C"
          fillOpacity="0.1"
          stroke="#68756C"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />
        <path
          d="M46 100c9 4 12 11 8 18-6 1-12-5-8-18Z"
          fill="#72A985"
          fillOpacity="0.5"
        />
        <circle cx="74" cy="96" r="8" fill="#E99A45" fillOpacity="0.4" />
        <rect
          x="68"
          y="110"
          width="12"
          height="20"
          rx="3.5"
          fill="#68756C"
          fillOpacity="0.25"
        />
      </g>

      {/* Trayecto interrumpido */}
      <path
        d="M106 105h44"
        stroke="#68756C"
        strokeOpacity="0.5"
        strokeWidth="2"
        strokeDasharray="6 6"
        strokeLinecap="round"
      />
      <g transform="translate(170 105)">
        <circle r="17" fill="#FFFFFF" stroke="#E99A45" strokeWidth="1.6" />
        <path
          d="M-6-6 6 6M6-6-6 6"
          stroke="#E99A45"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M194 105h40"
        stroke="#68756C"
        strokeOpacity="0.28"
        strokeWidth="2"
        strokeDasharray="6 6"
        strokeLinecap="round"
      />

      {/* Destino no alcanzado: recurso solo esbozado */}
      <g opacity="0.45">
        <circle
          cx="272"
          cy="105"
          r="34"
          stroke="#247A4A"
          strokeWidth="1.5"
          strokeDasharray="4 6"
        />
        <path
          d="M258 122h28"
          stroke="#247A4A"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M272 122V98"
          stroke="#247A4A"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M272 104c-6 0-11-5-11-11 6 0 11 5 11 11Z"
          stroke="#247A4A"
          strokeWidth="1.5"
        />
        <path
          d="M272 101c0-6 5-11 11-11 0 6-5 11-11 11Z"
          stroke="#72A985"
          strokeWidth="1.5"
        />
      </g>
      <text
        x="272"
        y="162"
        textAnchor="middle"
        className="fill-muted font-mono text-[9px] tracking-[0.16em]"
      >
        SIN APROVECHAR
      </text>
    </svg>
  );
}
