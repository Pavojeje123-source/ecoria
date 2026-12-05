import type { ReactNode } from "react";

type EyebrowProps = {
  children: ReactNode;
  tone?: "dark" | "light";
  className?: string;
};

/** Etiqueta superior de sección, en monoespaciada. */
export function Eyebrow({ children, tone = "dark", className }: EyebrowProps) {
  return (
    <p
      className={`flex items-center gap-2.5 font-mono text-[0.6875rem] tracking-[0.18em] uppercase ${
        tone === "light" ? "text-sage" : "text-green"
      } ${className ?? ""}`}
    >
      <span
        aria-hidden="true"
        className={`h-px w-6 ${tone === "light" ? "bg-sage/60" : "bg-green/40"}`}
      />
      {children}
    </p>
  );
}
