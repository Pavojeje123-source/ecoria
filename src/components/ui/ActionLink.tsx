import Link from "next/link";
import type { ReactNode } from "react";

type ActionLinkProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "inverse";
  className?: string;
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-[background-color,color,border-color,box-shadow,transform] duration-200 ease-out active:translate-y-px";

const variants: Record<NonNullable<ActionLinkProps["variant"]>, string> = {
  primary:
    "bg-forest text-white shadow-[0_1px_2px_rgba(18,61,42,0.25)] hover:bg-green hover:shadow-[0_6px_20px_-6px_rgba(36,122,74,0.55)]",
  secondary:
    "border border-forest/15 bg-white text-forest hover:border-green/40 hover:bg-mint/50",
  ghost: "text-forest hover:text-green",
  inverse:
    "bg-mint text-forest hover:bg-white hover:shadow-[0_6px_20px_-6px_rgba(0,0,0,0.4)]",
};

/** Enlace con apariencia de botón. Siempre apunta a contenido real. */
export function ActionLink({
  href,
  children,
  variant = "primary",
  className,
}: ActionLinkProps) {
  return (
    <Link
      href={href}
      className={`${base} ${variants[variant]} ${className ?? ""}`}
    >
      {children}
    </Link>
  );
}
