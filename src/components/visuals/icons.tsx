import type { ReactNode } from "react";

type IconProps = { className?: string };

/**
 * Iconos SVG propios, dibujados sobre una retícula de 24 px con trazo de
 * 1.5 px. Decorativos: el texto contiguo comunica el significado, por eso
 * quedan fuera del árbol de accesibilidad.
 */
function Icon({ children, className }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

/** Comerciantes: puesto de mercado con toldo y cajón de producto. */
export function IconMerchant({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M3 8h18l-1.5-4h-15L3 8Z" />
      <path d="M3 8c1.4 1.6 3.2 1.6 4.5 0 1.4 1.6 3.2 1.6 4.5 0 1.4 1.6 3.2 1.6 4.5 0 1.4 1.6 3.2 1.6 4.5 0" />
      <path d="M5 12v8h14v-8" />
      <path d="M9 20v-4h6v4" />
    </Icon>
  );
}

/** Personal de limpieza y recolección: carro de recolección. */
export function IconCollection({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M2 5h3l1.4 9.5A2 2 0 0 0 8.4 16h8.3" />
      <path d="M6.2 8h13.3l-1.1 5.5a1.5 1.5 0 0 1-1.5 1.2H7" />
      <circle cx="9.5" cy="19" r="1.6" />
      <circle cx="17" cy="19" r="1.6" />
      <path d="M11.5 10.5h3" />
    </Icon>
  );
}

/** Administradores del mercado: registro y lectura de datos. */
export function IconAdmin({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
      <path d="M9 3v2.5h6V3" />
      <path d="M9 16v-3" />
      <path d="M12 16v-6" />
      <path d="M15 16v-4" />
    </Icon>
  );
}

/** Posibles receptores: materia orgánica que vuelve a la tierra. */
export function IconReceiver({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4 14h16l-1.3 6.2a1 1 0 0 1-1 .8H6.3a1 1 0 0 1-1-.8L4 14Z" />
      <path d="M12 14V9" />
      <path d="M12 9c0-2.2 1.7-4 3.9-4 0 2.2-1.7 4-3.9 4Z" />
      <path d="M12 11c-2 0-3.6-1.6-3.6-3.6 2 0 3.6 1.6 3.6 3.6Z" />
    </Icon>
  );
}

/** Etapa 1 — Separar: un flujo mezclado que se divide en dos. */
export function IconSeparate({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M12 3v6" />
      <path d="M12 9c0 3-5 3-5 6v3" />
      <path d="M12 9c0 3 5 3 5 6v3" />
      <path d="M4.5 21h5" />
      <path d="M14.5 21h5" />
    </Icon>
  );
}

/** Etapa 2 — Conectar: dos puntos vinculados por un trayecto. */
export function IconConnect({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="5.5" cy="6.5" r="2.5" />
      <circle cx="18.5" cy="17.5" r="2.5" />
      <path d="M8 6.5h4.5a3.5 3.5 0 0 1 0 7H9a3.5 3.5 0 0 0 0 7h7" />
    </Icon>
  );
}

/** Etapa 3 — Aprovechar: ciclo cerrado con brote. */
export function IconTransform({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M20 12a8 8 0 1 0-3.1 6.3" />
      <path d="M16.6 13.2 20 12l1 3.4" />
      <path d="M12 16v-4" />
      <path d="M12 12c-1.9 0-3.4-1.5-3.4-3.4 1.9 0 3.4 1.5 3.4 3.4Z" />
      <path d="M12 12c0-2 1.6-3.6 3.6-3.6 0 2-1.6 3.6-3.6 3.6Z" />
    </Icon>
  );
}

/** Principio — Personas primero. */
export function IconPeople({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 20a5.5 5.5 0 0 1 11 0" />
      <path d="M16 5.5a3 3 0 0 1 0 5.8" />
      <path d="M17.5 14.2A5.5 5.5 0 0 1 20.5 19" />
    </Icon>
  );
}

/** Principio — Tecnología con propósito. */
export function IconPurpose({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" />
      <path d="M12 3.5V1.5M12 22.5v-2M3.5 12h-2M22.5 12h-2" />
    </Icon>
  );
}

/** Principio — Aprovechamiento responsable. */
export function IconResponsible({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M12 21s-7-4.2-7-9.8V5.6l7-2.6 7 2.6v5.6C19 16.8 12 21 12 21Z" />
      <path d="M9.2 12.1 11.4 14.3 15.2 10" />
    </Icon>
  );
}

/** Ubicación. */
export function IconPin({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M12 21.5s-6.5-6-6.5-11a6.5 6.5 0 1 1 13 0c0 5-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10.2" r="2.4" />
    </Icon>
  );
}

/** Flecha de avance, para enlaces y botones. */
export function IconArrowRight({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4.5 12h14" />
      <path d="M13 6.5 18.5 12 13 17.5" />
    </Icon>
  );
}

/** Flecha descendente, para el indicador de desplazamiento. */
export function IconArrowDown({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M12 4.5v14" />
      <path d="M6.5 13 12 18.5 17.5 13" />
    </Icon>
  );
}

export function IconMenu({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Icon>
  );
}

export function IconClose({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Icon>
  );
}

/* ── Iconos del Pasaporte ECORIA ──────────────────────────────────────── */

/** Confirmado. */
export function IconCheck({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4.5 12.5 9.5 17.5 19.5 7" />
    </Icon>
  );
}

/** Pendiente. */
export function IconClock({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3.2 2" />
    </Icon>
  );
}

/** Rechazado. */
export function IconX({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9 9l6 6M15 9l-6 6" />
    </Icon>
  );
}

export function IconPlus({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M12 5.5v13M5.5 12h13" />
    </Icon>
  );
}

export function IconMinus({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M5.5 12h13" />
    </Icon>
  );
}

/** Unidad: kilos. Balanza de platillo. */
export function IconScale({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M12 4.5v15" />
      <path d="M7 19.5h10" />
      <path d="M4 9h16" />
      <path d="M4 9l-2 5a4 4 0 0 0 8 0L8 9" />
      <path d="M16 9l-2 5a4 4 0 0 0 8 0l-2-5" />
    </Icon>
  );
}

/** Unidad: bolsas. */
export function IconBag({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M6.5 8h11l1.2 11.2a1.6 1.6 0 0 1-1.6 1.8H6.9a1.6 1.6 0 0 1-1.6-1.8L6.5 8Z" />
      <path d="M9 8c0-2.5 1.3-4 3-4s3 1.5 3 4" />
    </Icon>
  );
}

/** Unidad: canastos. */
export function IconBasket({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M3 9h18l-1.6 9.4a1.6 1.6 0 0 1-1.6 1.3H6.2a1.6 1.6 0 0 1-1.6-1.3L3 9Z" />
      <path d="M8 4.5 6.5 9M16 4.5 17.5 9" />
      <path d="M9 12.5v4.5M15 12.5v4.5" />
    </Icon>
  );
}

/** Tipo de residuo: frutas. */
export function IconFruit({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M12 8.5c4 0 6.5 2.9 6.5 6.3 0 3.4-2.9 5.7-6.5 5.7s-6.5-2.3-6.5-5.7c0-3.4 2.5-6.3 6.5-6.3Z" />
      <path d="M12 8.5V4" />
      <path d="M12 5.5c2.2-1.9 4.6-1.4 5.5-.9-.8 2-3.2 3.1-5.5.9Z" />
    </Icon>
  );
}

/** Tipo de residuo: verduras. */
export function IconVegetable({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M12 21V9.5" />
      <path d="M12 9.5C9 9.5 6.5 7 6.5 4 9.5 4 12 6.5 12 9.5Z" />
      <path d="M12 11.5c0-3 2.5-5.5 5.5-5.5 0 3-2.5 5.5-5.5 5.5Z" />
      <path d="M9 21h6" />
    </Icon>
  );
}

/** Tipo de residuo: mezcla. */
export function IconMixed({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="8.5" cy="9" r="4" />
      <circle cx="15.5" cy="15" r="4" />
      <path d="M11.4 11.8 12.6 13" />
    </Icon>
  );
}

/** Tipo de residuo: otros restos orgánicos. */
export function IconOther({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4 19.5h16" />
      <path d="M7 19.5c0-3.3 2.2-6 5-6s5 2.7 5 6" />
      <path d="M12 13.5V9" />
      <path d="M12 9c-2.2 0-4-1.8-4-4 2.2 0 4 1.8 4 4Z" />
    </Icon>
  );
}

/** Trazabilidad / pasaporte. */
export function IconPassport({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M5.5 3.5h13a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="9.5" r="2.8" />
      <path d="M8.5 16.5h7" />
    </Icon>
  );
}

/** Aviso o advertencia. */
export function IconAlert({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 8v4.5" />
      <path d="M12 16h.01" />
    </Icon>
  );
}

/** Reiniciar. */
export function IconReset({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4 12a8 8 0 1 1 2.6 5.9" />
      <path d="M4 7v5h5" />
    </Icon>
  );
}
