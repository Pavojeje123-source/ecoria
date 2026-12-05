import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  SignInGate,
  SignInGateFallback,
} from "@/components/panel/SignInGate";

export const metadata: Metadata = {
  title: "Acceso",
  description:
    "Acceso al panel de ECORIA para puestos, recolección y receptores del Mercado Campesino de Tarija.",
  // No tiene sentido que un buscador indexe una pantalla de acceso, y menos
  // con el parámetro `next` en la dirección.
  robots: { index: false, follow: false },
};

/**
 * Pantalla de acceso.
 *
 * El cuerpo de la página no lee cookies ni `searchParams` a propósito: así se
 * prerenderiza y aparece completo de inmediato. Lo que depende de la petición
 * vive en `SignInGate`, dentro de un `<Suspense>`.
 *
 * Nótese que `searchParams` se pasa **sin resolver**: esperarlo aquí haría
 * dinámica toda la ruta, que es justamente lo que se evita.
 */
export default function AccesoPage({ searchParams }: PageProps<"/acceso">) {
  const nextParam = searchParams.then((params) => params.next);

  return (
    <div className="bg-cream">
      <div className="mx-auto w-full max-w-md px-5 py-16 sm:px-8 sm:py-24">
        <p className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase">
          Panel ECORIA
        </p>
        <h1 className="mt-3 text-3xl leading-tight text-forest sm:text-4xl">
          Entrar al panel
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          Este acceso es para los lotes reales. Si lo que buscas es ver cómo
          funciona el Pasaporte, no hace falta cuenta:{" "}
          <Link
            href="/demo"
            className="text-green underline decoration-sage/60 underline-offset-2 transition-colors hover:text-forest"
          >
            la demostración es pública
          </Link>
          .
        </p>

        <Suspense fallback={<SignInGateFallback />}>
          <SignInGate nextParam={nextParam} />
        </Suspense>

        {/*
          No hay enlace de registro porque no hay registro. Decirlo aquí evita
          que alguien busque un botón que no existe, y es la misma regla que
          impone `enable_signup = false` en supabase/config.toml: nadie se crea
          una cuenta ni elige su propio rol.
        */}
        <div className="mt-10 border-t border-sage/25 pt-6">
          <p className="text-sm leading-relaxed text-muted">
            Las cuentas se crean por invitación de la administración del
            mercado, que también asigna el rol. No hay registro abierto ni
            forma de cambiarse el rol desde aquí.
          </p>
        </div>
      </div>
    </div>
  );
}
