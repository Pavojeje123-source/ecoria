import { FinalCta } from "@/components/sections/FinalCta";
import { Hero } from "@/components/sections/Hero";
import { PassportSection } from "@/components/sections/PassportSection";
import { PeopleSection } from "@/components/sections/PeopleSection";
import { PhilosophySection } from "@/components/sections/PhilosophySection";
import { PilotSection } from "@/components/sections/PilotSection";
import { ProblemSection } from "@/components/sections/ProblemSection";
import { ProposalSection } from "@/components/sections/ProposalSection";

/**
 * Página de inicio de ECORIA.
 *
 * Se renderiza íntegramente en el servidor: no hay datos dinámicos ni lectura
 * de cabeceras o cookies, así que forma parte del shell estático. El único
 * JavaScript enviado al navegador es el de la cabecera (menú móvil y sección
 * activa).
 */
export default function Home() {
  return (
    <>
      <Hero />
      <ProblemSection />
      <PeopleSection />
      <ProposalSection />
      <PassportSection />
      <PilotSection />
      <PhilosophySection />
      <FinalCta />
    </>
  );
}
