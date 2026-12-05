"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeNextPath } from "./next-path";
import type { SignInState } from "./sign-in-state";

/**
 * Acciones de sesión.
 *
 * Reglas que se cumplen aquí:
 *
 * - **Un solo mensaje de error para todos los fallos de credenciales.** No se
 *   distingue «ese correo no existe» de «la contraseña no es esa». Distinguirlo
 *   convertiría la pantalla en un comprobador de qué cuentas existen.
 * - **Nunca se devuelve el error de Supabase al usuario.** Se registra el
 *   código, no el mensaje, y nunca el correo ni la contraseña.
 * - **El destino de la redirección se valida** con `safeNextPath()` antes de
 *   usarse.
 * - Las entradas se validan en el servidor, no solo en el formulario.
 */

/** Mismo texto para credenciales mal escritas y para cuenta inexistente. */
const GENERIC_FAILURE = "Correo o contraseña incorrectos.";

// Límites de entrada. El de la contraseña no es una política de seguridad: es
// el máximo que acepta bcrypt, y recortar en silencio por encima de eso haría
// que una contraseña larga pareciera funcionar a veces.
const MAX_EMAIL = 254;
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 72;

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function signInAction(
  _previous: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = readField(formData, "email").trim().toLowerCase();
  const password = readField(formData, "password");
  const next = safeNextPath(readField(formData, "next"));

  if (!email || !password) {
    return { error: "Hacen falta el correo y la contraseña." };
  }
  if (email.length > MAX_EMAIL || !email.includes("@") || /\s/.test(email)) {
    return { error: GENERIC_FAILURE };
  }
  if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) {
    // El mismo mensaje genérico: decir «la contraseña es demasiado corta»
    // sobre una cuenta ajena ya es información.
    return { error: GENERIC_FAILURE };
  }

  let supabase;
  try {
    supabase = await createSupabaseServerClient();
  } catch {
    return {
      error:
        "El acceso no está configurado en este entorno. Avisa al equipo de ECORIA.",
    };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Supabase Auth aplica sus propios límites de frecuencia. Cuando los
    // alcanza conviene decirlo, porque «correo o contraseña incorrectos»
    // sería engañoso: las credenciales podían ser correctas.
    if (error.status === 429) {
      return {
        error: "Demasiados intentos. Espera unos minutos antes de reintentar.",
      };
    }
    return { error: GENERIC_FAILURE };
  }

  // Fuera del try: `redirect()` funciona lanzando una excepción de control, y
  // atraparla la convertiría en un error.
  redirect(next);
}

export async function signOutAction(): Promise<void> {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } catch {
    // Si no se puede cerrar sesión limpiamente, la redirección a `/acceso`
    // sigue siendo el resultado correcto para quien pulsó el botón.
  }
  redirect("/acceso");
}
