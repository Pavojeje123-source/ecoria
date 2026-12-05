import type { ReactNode } from "react";
import { IconAlert } from "@/components/visuals/icons";

/**
 * Contenedor de controles de simulación.
 *
 * Todo lo que haya aquí dentro imita la acción de una persona que en la
 * realidad no está presente. El marco discontinuo y la etiqueta existen para
 * que nadie confunda esto con una operación real.
 */
export function SimulationPanel({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-dashed border-amber/45 bg-amber/5 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber/15 text-[#8a5416]">
          <IconAlert className="h-4 w-4" />
        </span>
        <div>
          <p className="font-mono text-[0.625rem] tracking-[0.16em] text-[#8a5416] uppercase">
            Control de simulación
          </p>
          <h3 className="mt-1 text-base font-semibold text-forest">{title}</h3>
          {description ? (
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
