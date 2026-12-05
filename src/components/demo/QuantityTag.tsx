import { formatQuantity, MEASUREMENT_LABELS } from "@/lib/demo/labels";
import { IconScale } from "@/components/visuals/icons";
import type { Quantity } from "@/lib/demo/types";

/**
 * Cantidad con su procedencia.
 *
 * Una estimación y un pesaje no son el mismo dato, así que no se muestran
 * igual: lo estimado lleva el signo «≈» y un borde discontinuo; lo pesado,
 * borde sólido e icono de balanza. La diferencia se ve de un vistazo.
 */
export function QuantityTag({
  quantity,
  size = "md",
  className,
}: {
  quantity: Quantity;
  size?: "sm" | "md";
  className?: string;
}) {
  const isEstimate = quantity.kind === "estimada";
  const text = formatQuantity(quantity.value, quantity.unit);

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-lg border ${
        isEstimate
          ? "border-dashed border-amber/50 bg-amber/8 text-[#8a5416]"
          : "border-green/25 bg-mint/50 text-forest"
      } ${size === "sm" ? "px-2 py-1 text-xs" : "px-3 py-1.5 text-sm"} ${className ?? ""}`}
    >
      {!isEstimate ? (
        <IconScale className="h-3.5 w-3.5 shrink-0 opacity-70" />
      ) : null}
      <span className="font-medium">
        {isEstimate ? "≈ " : ""}
        {text}
      </span>
      <span className="font-mono text-[0.5625rem] tracking-[0.1em] uppercase opacity-70">
        {MEASUREMENT_LABELS[quantity.kind]}
      </span>
    </span>
  );
}
