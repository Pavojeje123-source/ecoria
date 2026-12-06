import type { Metadata } from "next";
import { DemoBanner } from "@/components/demo/DemoBanner";
import { DemoIntro } from "@/components/demo/DemoIntro";
import { DemoProvider } from "@/components/demo/DemoContext";
import { DemoWorkspace } from "@/components/demo/DemoWorkspace";
import { ValidationQuestions } from "@/components/demo/ValidationQuestions";

export const metadata: Metadata = {
  title: "Pasaporte ECORIA — prototipo interactivo",
  description:
    "Prototipo interactivo con datos de demostración: registrar un lote de residuos orgánicos y seguir su recorrido hasta una confirmación de aprovechamiento. En validación con el Mercado Campesino de Tarija, todavía no en operación.",
  alternates: { canonical: "/demo" },
  openGraph: {
    title: "Pasaporte ECORIA — prototipo interactivo",
    description:
      "Cada residuo tiene una historia que podemos seguir. Prototipo de trazabilidad con datos de demostración.",
    url: "/demo",
  },
};

/**
 * Página del Pasaporte ECORIA.
 *
 * `DemoIntro` y `ValidationQuestions` son Server Components aunque estén dentro
 * de `DemoProvider`: al pasarse como hijos de un Client Component siguen
 * renderizándose en el servidor y su código no viaja al navegador.
 */
export default function DemoPage() {
  return (
    <DemoProvider>
      <DemoBanner />
      <DemoIntro />
      <DemoWorkspace />
      <ValidationQuestions />
    </DemoProvider>
  );
}
