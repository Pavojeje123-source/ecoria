"use client";

import { useDemo } from "./DemoContext";
import { IconReset } from "@/components/visuals/icons";

/**
 * Aviso permanente de que nada de lo que se ve aquí es real.
 *
 * Es `sticky` a propósito: acompaña a la persona durante toda la demostración,
 * aunque se desplace.
 */
export function DemoBanner() {
  const { dispatch } = useDemo();

  return (
    <div className="sticky top-[4.5rem] z-40 border-y border-amber/35 bg-amber/12 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-2.5 sm:px-8">
        <p className="flex items-center gap-2.5 font-mono text-[0.625rem] leading-tight tracking-[0.12em] text-[#7a4a13] uppercase sm:text-[0.6875rem]">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-amber"
          />
          Prototipo interactivo — datos de demostración
        </p>
        <button
          type="button"
          onClick={() => dispatch({ type: "reset" })}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-amber/45 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-[#8a5416] transition-colors hover:border-amber hover:bg-white"
        >
          <IconReset className="h-3.5 w-3.5" />
          Reiniciar demostración
        </button>
      </div>
    </div>
  );
}
