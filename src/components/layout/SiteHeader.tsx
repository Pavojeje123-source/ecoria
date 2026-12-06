"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { EcoriaLogo } from "@/components/brand/EcoriaLogo";
import {
  IconArrowRight,
  IconClose,
  IconMenu,
} from "@/components/visuals/icons";
import { NAV_ITEMS, PRIMARY_CTA, SECONDARY_CTA } from "@/content/navigation";

/**
 * Cabecera principal.
 *
 * Fuera de la portada se muestra una variante compacta: los enlaces de sección
 * llevarían a otra página, y en medio de una demostración eso distrae más de lo
 * que ayuda. Queda el logotipo y una vuelta explícita al inicio.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [menuRequested, setMenuRequested] = useState(false);
  // El menú solo existe en la portada: derivarlo evita tener que apagarlo
  // desde un efecto al cambiar de ruta.
  const open = isHome && menuRequested;
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>(
    NAV_ITEMS[0].sectionId,
  );

  // Borde y fondo sólido solo después de desplazarse
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Sección visible, para marcar el enlace actual
  useEffect(() => {
    if (!isHome) return;

    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.sectionId),
    ).filter((element): element is HTMLElement => element !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [isHome]);

  // Cierra el menú móvil con Escape y bloquea el desplazamiento de fondo
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuRequested(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled || open || !isHome
          ? "border-b border-forest/10 bg-cream/85 shadow-[0_1px_20px_-12px_rgba(18,61,42,0.35)] backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[4.5rem] w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          aria-label="ECORIA — ir al inicio"
          className="rounded-sm transition-opacity hover:opacity-80"
        >
          <EcoriaLogo />
        </Link>

        {isHome ? (
          <>
            {/* Navegación de escritorio */}
            <nav aria-label="Navegación principal" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {NAV_ITEMS.map((item) => {
                  const active = activeSection === item.sectionId;
                  return (
                    <li key={item.sectionId}>
                      <Link
                        href={item.href}
                        aria-current={active ? "true" : undefined}
                        className={`relative rounded-full px-3.5 py-2 text-sm transition-colors duration-200 ${
                          active ? "text-forest" : "text-muted hover:text-forest"
                        }`}
                      >
                        {item.label}
                        <span
                          aria-hidden="true"
                          className={`absolute inset-x-3.5 -bottom-0.5 h-px origin-left bg-green transition-transform duration-300 ease-out ${
                            active ? "scale-x-100" : "scale-x-0"
                          }`}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center gap-2">
              <Link
                href={SECONDARY_CTA.href}
                className="hidden items-center rounded-full px-3.5 py-2.5 text-sm text-muted transition-colors duration-200 hover:text-forest lg:inline-flex"
              >
                {SECONDARY_CTA.label}
              </Link>

              <Link
                href={PRIMARY_CTA.href}
                className="hidden items-center gap-2 rounded-full bg-forest px-[1.125rem] py-2.5 text-sm font-medium text-white shadow-[0_1px_2px_rgba(18,61,42,0.25)] transition-all duration-200 hover:bg-green hover:shadow-[0_6px_18px_-6px_rgba(36,122,74,0.55)] sm:inline-flex"
              >
                {PRIMARY_CTA.label}
                <IconArrowRight className="h-4 w-4" />
              </Link>

              <button
                type="button"
                onClick={() => setMenuRequested((value) => !value)}
                aria-expanded={open}
                aria-controls="menu-movil"
                aria-label={open ? "Cerrar menú" : "Abrir menú"}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-forest/12 bg-white/70 text-forest transition-colors hover:border-green/40 hover:bg-mint/60 lg:hidden"
              >
                {open ? (
                  <IconClose className="h-5 w-5" />
                ) : (
                  <IconMenu className="h-5 w-5" />
                )}
              </button>
            </div>
          </>
        ) : (
          // Variante compacta fuera de la portada
          <div className="flex items-center gap-2.5">
            <span className="hidden font-mono text-[0.625rem] tracking-[0.14em] text-muted uppercase sm:inline">
              Prototipo
            </span>
            <Link
              href={SECONDARY_CTA.href}
              className="inline-flex items-center rounded-full px-3 py-2.5 text-sm text-muted transition-colors hover:text-forest sm:px-3.5"
            >
              {SECONDARY_CTA.label}
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white/70 px-4 py-2.5 text-sm font-medium text-forest transition-colors hover:border-green/40 hover:bg-mint/50"
            >
              <span className="sm:hidden">Inicio</span>
              <span className="hidden sm:inline">Volver al inicio</span>
            </Link>
          </div>
        )}
      </div>

      {/* Menú móvil */}
      {isHome ? (
        <div
          id="menu-movil"
          hidden={!open}
          className="border-t border-forest/10 bg-cream/95 backdrop-blur-md lg:hidden"
        >
          <nav aria-label="Navegación móvil" className="px-5 py-4 sm:px-8">
            <ul className="flex flex-col">
              {NAV_ITEMS.map((item) => (
                <li key={item.sectionId}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuRequested(false)}
                    aria-current={
                      activeSection === item.sectionId ? "true" : undefined
                    }
                    className={`flex items-center justify-between border-b border-forest/8 py-3.5 text-base transition-colors ${
                      activeSection === item.sectionId
                        ? "text-forest"
                        : "text-muted hover:text-forest"
                    }`}
                  >
                    {item.label}
                    <IconArrowRight className="h-4 w-4 opacity-40" />
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={SECONDARY_CTA.href}
                  onClick={() => setMenuRequested(false)}
                  className="flex items-center justify-between border-b border-forest/8 py-3.5 text-base text-muted transition-colors hover:text-forest"
                >
                  {SECONDARY_CTA.label}
                  <IconArrowRight className="h-4 w-4 opacity-40" />
                </Link>
              </li>
            </ul>
            <Link
              href={PRIMARY_CTA.href}
              onClick={() => setMenuRequested(false)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-green"
            >
              {PRIMARY_CTA.label}
              <IconArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
