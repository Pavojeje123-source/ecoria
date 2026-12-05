"use client";

import { useActionState } from "react";
import { signInAction } from "@/lib/auth/actions";
import {
  SIGN_IN_INITIAL_STATE,
  type SignInState,
} from "@/lib/auth/sign-in-state";

/**
 * Formulario de acceso.
 *
 * Es un `<form action={...}>` con una Server Action, así que funciona también
 * si el JavaScript no ha cargado todavía. En un mercado con una conexión
 * irregular eso no es un detalle.
 *
 * El error llega del servidor, no se calcula aquí: validar en el cliente y
 * confiar en ese resultado sería validar en el sitio equivocado.
 */
export function SignInForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState<SignInState, FormData>(
    signInAction,
    SIGN_IN_INITIAL_STATE,
  );

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <input type="hidden" name="next" value={next} />

      <div>
        <label
          htmlFor="email"
          className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase"
        >
          Correo
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          spellCheck={false}
          className="mt-2 block w-full rounded-xl border border-sage/40 bg-white px-4 py-3 text-base text-ink outline-none transition-colors placeholder:text-muted/70 focus-visible:border-green focus-visible:ring-2 focus-visible:ring-green/25"
          placeholder="nombre@ejemplo.com"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="font-mono text-[0.5625rem] tracking-[0.14em] text-muted uppercase"
        >
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
          maxLength={72}
          className="mt-2 block w-full rounded-xl border border-sage/40 bg-white px-4 py-3 text-base text-ink outline-none transition-colors focus-visible:border-green focus-visible:ring-2 focus-visible:ring-green/25"
        />
      </div>

      {state.error ? (
        // `role="alert"` para que un lector de pantalla lo anuncie al
        // aparecer, sin que haga falta volver a recorrer el formulario.
        <p
          role="alert"
          className="rounded-xl border border-amber/45 bg-amber/10 px-4 py-3 text-sm leading-relaxed text-[#8a5416]"
        >
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center rounded-full bg-forest px-6 py-3.5 text-base font-medium text-white transition-colors hover:bg-green disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Comprobando…" : "Entrar"}
      </button>
    </form>
  );
}
