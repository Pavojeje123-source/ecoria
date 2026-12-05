/**
 * Datos públicos del sitio.
 *
 * `siteUrl` sale del entorno para no fijar un dominio en el código. Todos los
 * valores de este archivo son públicos por definición: aquí no deben entrar
 * secretos ni credenciales.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  // Vercel expone el dominio de producción durante el build.
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;

  return "http://localhost:3000";
}

export const SITE = {
  name: "ECORIA",
  tagline: "De residuo a recurso.",
  description:
    "ECORIA busca transformar la manera en que gestionamos los residuos orgánicos, facilitando su separación y conectando a las personas con nuevas oportunidades de aprovechamiento. Proyecto piloto en desarrollo en el Mercado Campesino de Tarija, Bolivia.",
  locale: "es_BO",
  url: resolveSiteUrl(),
} as const;
