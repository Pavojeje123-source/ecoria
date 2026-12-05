import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Origen de Supabase, si está configurado.
 *
 * Se lee para permitirlo en `connect-src` cuando empecemos a consultar la API.
 * Es una variable NEXT_PUBLIC_*, es decir, pública por definición: solo se usa
 * su origen y nunca se registra su valor.
 */
function supabaseOrigin(): string | null {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

/**
 * Content Security Policy.
 *
 * Esta versión no usa nonce: la página de inicio es estática y los nonce
 * exigen renderizado dinámico en cada visita (ver la guía de CSP de Next.js).
 * Por eso `script-src` y `style-src` necesitan todavía 'unsafe-inline', que es
 * la principal limitación conocida de esta política. Está documentada en
 * SECURITY.md junto con el plan para endurecerla cuando exista `proxy.ts`.
 */
function contentSecurityPolicy(): string {
  const supabase = supabaseOrigin();

  const connectSrc = [
    "'self'",
    supabase,
    // Supabase Realtime viaja por WebSocket sobre el mismo host.
    supabase ? supabase.replace(/^https:/, "wss:") : null,
    isDev ? "ws:" : null,
  ].filter(Boolean) as string[];

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    // 'unsafe-eval' lo necesita React en desarrollo para las trazas de error.
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(isDev ? ["'unsafe-eval'"] : []),
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:"],
    // next/font descarga las tipografías en el build y las sirve localmente.
    "font-src": ["'self'"],
    "connect-src": connectSrc,
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    "frame-src": ["'none'"],
    "worker-src": ["'self'", "blob:"],
    "manifest-src": ["'self'"],
  };

  const policy = Object.entries(directives)
    .map(([key, values]) => `${key} ${values.join(" ")}`)
    .join("; ");

  return isDev ? policy : `${policy}; upgrade-insecure-requests`;
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // No revelar el framework ni su versión en las respuestas.
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    const securityHeaders = [
      { key: "Content-Security-Policy", value: contentSecurityPolicy() },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      // Respaldo para navegadores sin soporte de frame-ancestors.
      { key: "X-Frame-Options", value: "DENY" },
      {
        key: "Permissions-Policy",
        value: [
          "camera=()",
          "microphone=()",
          "geolocation=()",
          "payment=()",
          "usb=()",
          "magnetometer=()",
          "accelerometer=()",
        ].join(", "),
      },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      { key: "X-DNS-Prefetch-Control", value: "off" },
    ];

    // HSTS solo en producción: en local se sirve por HTTP.
    if (!isDev) {
      securityHeaders.push({
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
      });
    }

    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
