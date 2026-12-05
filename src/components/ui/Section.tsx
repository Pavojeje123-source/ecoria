import type { ReactNode } from "react";

type SectionProps = {
  id?: string;
  children: ReactNode;
  /** Fondo de la sección. */
  tone?: "cream" | "white" | "forest" | "mint";
  className?: string;
  "aria-labelledby"?: string;
};

const toneClass: Record<NonNullable<SectionProps["tone"]>, string> = {
  cream: "bg-cream text-ink",
  white: "bg-white text-ink",
  forest: "bg-forest text-mint",
  mint: "bg-mint/40 text-ink",
};

/** Envoltorio de sección: ritmo vertical, ancho máximo y ancla de scroll. */
export function Section({
  id,
  children,
  tone = "cream",
  className,
  ...rest
}: SectionProps) {
  return (
    <section
      id={id}
      className={`scroll-mt-24 ${toneClass[tone]} ${className ?? ""}`}
      {...rest}
    >
      <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-24 lg:py-32">
        {children}
      </div>
    </section>
  );
}
