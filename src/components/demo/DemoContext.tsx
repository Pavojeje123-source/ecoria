"use client";

import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";
import { demoReducer, type DemoAction } from "@/lib/demo/reducer";
import { createInitialState } from "@/lib/demo/seed";
import type { Batch, DemoState } from "@/lib/demo/types";

type DemoContextValue = {
  state: DemoState;
  dispatch: Dispatch<DemoAction>;
  selectedBatch: Batch | null;
};

const DemoContext = createContext<DemoContextValue | null>(null);

/**
 * Estado de la demostración.
 *
 * Vive solo en memoria: al recargar la página vuelve al punto de partida, y no
 * se escribe nada en Supabase ni en el navegador. Es deliberado — esto es un
 * prototipo para conversar con personas, no un registro de datos reales.
 */
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(demoReducer, null, createInitialState);

  const value = useMemo<DemoContextValue>(() => {
    const selectedBatch =
      state.batches.find((batch) => batch.id === state.selectedBatchId) ?? null;
    return { state, dispatch, selectedBatch };
  }, [state]);

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoContextValue {
  const value = useContext(DemoContext);
  if (value === null) {
    throw new Error("useDemo debe usarse dentro de <DemoProvider>.");
  }
  return value;
}
