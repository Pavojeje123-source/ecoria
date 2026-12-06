import Link from "next/link";
import { EcoriaLogo } from "@/components/brand/EcoriaLogo";
import {
  DEMO_ROUTE,
  PROJECT_ROUTE,
  FOOTER_EXTRA_ITEMS,
  NAV_ITEMS,
} from "@/content/navigation";

export function SiteFooter() {
  return (
    <footer className="border-t border-forest/10 bg-cream">
      <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm">
            <EcoriaLogo withTagline />
            <p className="mt-5 text-sm leading-relaxed text-muted">
              ECORIA es un proyecto tecnológico en desarrollo que busca
              facilitar la separación y el aprovechamiento de los residuos
              orgánicos, empezando por el Mercado Campesino de Tarija.
            </p>
            <p className="mt-5 flex items-center gap-2 font-mono text-[0.6875rem] tracking-[0.14em] text-muted uppercase">
              Tarija, Bolivia
              <span aria-hidden="true" className="h-px w-4 bg-forest/20" />
              2026
            </p>
          </div>

          <nav aria-label="Secciones de la página">
            <h2 className="font-mono text-[0.6875rem] tracking-[0.18em] text-forest uppercase">
              Secciones
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted transition-colors hover:text-forest"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Más sobre el proyecto">
            <h2 className="font-mono text-[0.6875rem] tracking-[0.18em] text-forest uppercase">
              El proyecto
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {FOOTER_EXTRA_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted transition-colors hover:text-forest"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={PROJECT_ROUTE}
                  className="text-sm text-muted transition-colors hover:text-forest"
                >
                  Competencia, viabilidad e impacto
                </Link>
              </li>
              <li>
                <Link
                  href={DEMO_ROUTE}
                  className="text-sm text-muted transition-colors hover:text-forest"
                >
                  Prototipo interactivo
                </Link>
              </li>
              <li>
                <span className="text-sm text-muted/70">
                  Hackathon 2026 · Bolivia
                </span>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-forest/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">
            © 2026 ECORIA. Proyecto piloto en desarrollo.
          </p>
          <p className="text-xs text-muted/80">
            Las etapas descritas corresponden a nuestra propuesta y continúan en
            validación.
          </p>
        </div>
      </div>
    </footer>
  );
}
