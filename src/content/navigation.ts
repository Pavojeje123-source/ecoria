/**
 * Navegación del sitio.
 *
 * Los destinos de sección se escriben con la ruta incluida (`/#problema`) y no
 * como ancla relativa (`#problema`): así siguen funcionando desde cualquier
 * ruta, por ejemplo desde `/demo`, donde una ancla suelta apuntaría a una
 * sección que no existe en esa página.
 *
 * `sectionId` se conserva aparte porque la cabecera observa esos elementos
 * para señalar la sección visible.
 */
export type NavItem = {
  label: string;
  sectionId: string;
  href: string;
};

function sectionLink(label: string, sectionId: string): NavItem {
  return { label, sectionId, href: `/#${sectionId}` };
}

export const NAV_ITEMS: readonly NavItem[] = [
  sectionLink("Inicio", "inicio"),
  sectionLink("El problema", "problema"),
  sectionLink("Nuestra propuesta", "propuesta"),
  sectionLink("Cómo funciona", "como-funciona"),
  sectionLink("Nuestro propósito", "proposito"),
] as const;

/** Enlaces secundarios del pie, hacia secciones que no están en la cabecera. */
export const FOOTER_EXTRA_ITEMS: readonly NavItem[] = [
  sectionLink("Las personas", "personas"),
  sectionLink("Pasaporte ECORIA", "pasaporte"),
  sectionLink("Caso piloto", "piloto"),
] as const;

/** Ruta del prototipo interactivo. */
export const DEMO_ROUTE = "/demo";

/**
 * Acción principal.
 *
 * Lleva al prototipo del Pasaporte ECORIA, que es el contenido más concreto
 * que podemos mostrar hoy. Es una ruta real, no un ancla decorativa.
 */
export const PRIMARY_CTA = {
  label: "Explorar demostración",
  href: DEMO_ROUTE,
} as const;

/** Ruta del expediente del proyecto: competencia, viabilidad, impacto e IA. */
export const PROJECT_ROUTE = "/proyecto";

/**
 * Acción secundaria.
 *
 * No entra en NAV_ITEMS a propósito: la cabecera recorre esa lista buscando un
 * elemento del documento por `sectionId` para señalar la sección visible, y un
 * enlace a otra ruta no tiene ninguno. Meterlo ahí rompería el observador en
 * silencio.
 */
export const SECONDARY_CTA = {
  label: "El proyecto",
  href: PROJECT_ROUTE,
} as const;

/**
 * Secciones internas de `/proyecto`.
 *
 * Estas sí son anclas relativas, y la excepción es deliberada: solo se usan
 * dentro de la propia página, en su índice, donde no hay riesgo de que
 * apunten a una sección que no exista.
 */
export const PROJECT_SECTIONS: readonly NavItem[] = [
  { label: "Competencia", sectionId: "competencia", href: "/proyecto#competencia" },
  { label: "Viabilidad", sectionId: "viabilidad", href: "/proyecto#viabilidad" },
  { label: "Impacto", sectionId: "impacto", href: "/proyecto#impacto" },
  { label: "IA", sectionId: "ia", href: "/proyecto#ia" },
] as const;
