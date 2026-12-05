import { EcoriaMark } from "./EcoriaMark";

type EcoriaLogoProps = {
  tone?: "dark" | "light";
  /** Muestra el eslogan bajo el logotipo. */
  withTagline?: boolean;
  className?: string;
};

/** Logotipo completo: isotipo + marca tipográfica. */
export function EcoriaLogo({
  tone = "dark",
  withTagline = false,
  className,
}: EcoriaLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ""}`}>
      <EcoriaMark tone={tone} className="h-8 w-8 shrink-0" />
      <span className="flex flex-col leading-none">
        <span
          className={`text-[1.0625rem] font-semibold tracking-[0.16em] ${
            tone === "light" ? "text-white" : "text-forest"
          }`}
        >
          ECORIA
        </span>
        {withTagline ? (
          <span
            className={`mt-1 font-mono text-[0.625rem] tracking-[0.08em] ${
              tone === "light" ? "text-mint/70" : "text-muted"
            }`}
          >
            De residuo a recurso.
          </span>
        ) : null}
      </span>
    </span>
  );
}
