"use client";

import { useState } from "react";
import {
  IconMerchant,
  IconPassport,
  IconReceiver,
} from "@/components/visuals/icons";
import { useDemo } from "./DemoContext";
import { DemoGuide } from "./DemoGuide";
import { MerchantPanel } from "./MerchantPanel";
import { PassportView } from "./PassportView";
import { ReceiverPanel } from "./ReceiverPanel";
import { TraceabilityBalance } from "./TraceabilityBalance";

type Role = "comerciante" | "pasaporte" | "receptor";

const ROLES: readonly {
  id: Role;
  label: string;
  short: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "comerciante",
    label: "Panel del comerciante",
    short: "Comerciante",
    Icon: IconMerchant,
  },
  {
    id: "pasaporte",
    label: "Pasaporte del residuo",
    short: "Pasaporte",
    Icon: IconPassport,
  },
  {
    id: "receptor",
    label: "Panel del receptor",
    short: "Receptor",
    Icon: IconReceiver,
  },
];

/**
 * Espacio de trabajo de la demostración.
 *
 * Las tres vistas corresponden a los tres papeles que intervienen. Cambiar de
 * pestaña es cambiar de punto de vista sobre los mismos lotes, nunca sobre
 * datos distintos.
 */
export function DemoWorkspace() {
  const { dispatch } = useDemo();
  const [role, setRole] = useState<Role>("comerciante");
  const [receiverFocus, setReceiverFocus] = useState<string | null>(null);

  function openPassport(batchId: string) {
    dispatch({ type: "select-batch", batchId });
    setRole("pasaporte");
  }

  function goToReceiver(batchId: string) {
    dispatch({ type: "select-batch", batchId });
    setReceiverFocus(batchId);
    setRole("receptor");
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 sm:pb-24">
      <DemoGuide activeRole={role} onGo={setRole} />

      {/* Selector de papel */}
      <div
        role="tablist"
        aria-label="Punto de vista de la demostración"
        className="mt-6 grid grid-cols-3 gap-1 rounded-2xl border border-forest/10 bg-white p-1.5"
      >
        {ROLES.map(({ id, label, short, Icon }) => {
          const active = role === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={active}
              aria-controls={`panel-${id}`}
              onClick={() => setRole(id)}
              className={`flex items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-medium transition-colors duration-200 ${
                active
                  ? "bg-forest text-white"
                  : "text-muted hover:bg-mint/40 hover:text-forest"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{label}</span>
              <span className="sm:hidden">{short}</span>
            </button>
          );
        })}
      </div>

      {/* Vista activa */}
      <div
        role="tabpanel"
        id={`panel-${role}`}
        aria-labelledby={`tab-${role}`}
        className="mt-6"
      >
        {role === "comerciante" ? (
          <MerchantPanel onOpenPassport={openPassport} />
        ) : null}
        {role === "pasaporte" ? (
          <PassportView onGoToReceiver={goToReceiver} />
        ) : null}
        {role === "receptor" ? (
          <ReceiverPanel
            initialBatchId={receiverFocus}
            onOpenPassport={openPassport}
          />
        ) : null}
      </div>

      <div className="mt-10">
        <TraceabilityBalance />
      </div>
    </div>
  );
}
