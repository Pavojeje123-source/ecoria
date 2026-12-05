/**
 * Tipo y valor inicial del estado del formulario de acceso.
 *
 * Están aquí y no en `actions.ts` por una restricción de Next: un archivo
 * marcado con `"use server"` solo puede exportar funciones asíncronas, porque
 * cada exportación se convierte en un punto de entrada invocable desde el
 * cliente. Un objeto exportado desde ahí rompe el build.
 */
export type SignInState = {
  error: string | null;
};

export const SIGN_IN_INITIAL_STATE: SignInState = { error: null };
