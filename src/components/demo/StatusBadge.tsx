import { STATUS_LABELS } from "@/lib/demo/labels";
import type { StageStatus } from "@/lib/demo/types";
import { IconCheck, IconClock, IconX } from "@/components/visuals/icons";

type Tone = StageStatus | "rechazado";

const TONES: Record<Tone, { box: string; label: string }> = {
  pendiente: {
    box: "border-dashed border-muted/35 bg-transparent text-muted",
    label: STATUS_LABELS.pendiente,
  },
  registrado: {
    box: "border-sage/45 bg-mint/45 text-forest",
    label: STATUS_LABELS.registrado,
  },
  confirmado: {
    box: "border-green/30 bg-green text-white",
    label: STATUS_LABELS.confirmado,
  },
  rechazado: {
    box: "border-amber/45 bg-amber/12 text-[#8a5416]",
    label: "Rechazado",
  },
};

/**
 * Distintivo de estado.
 *
 * Los tres estados se distinguen por forma además de por color (borde
 * discontinuo, relleno suave, relleno sólido) para que sigan siendo
 * diferenciables sin depender de la percepción del color.
 */
export function StatusBadge({
  status,
  className,
}: {
  status: Tone;
  className?: string;
}) {
  const tone = TONES[status];
  const Glyph =
    status === "confirmado"
      ? IconCheck
      : status === "rechazado"
        ? IconX
        : IconClock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.1em] uppercase ${tone.box} ${className ?? ""}`}
    >
      <Glyph className="h-3 w-3" />
      {tone.label}
    </span>
  );
}
