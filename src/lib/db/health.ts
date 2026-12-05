import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Si el esquema de ECORIA existe en la base conectada.
 *
 * Existe porque las migraciones de `supabase/migrations/` están escritas y sin
 * aplicar. Sin esta comprobación, el panel mostraría un error genérico y
 * alguien perdería un rato buscando un fallo de código donde solo falta
 * ejecutar una migración.
 */
export type SchemaStatus =
  | "listo"
  | "sin-migrar"
  | "sin-configurar"
  | "sin-acceso";

/** `undefined_table` de PostgreSQL: la relación consultada no existe. */
const UNDEFINED_TABLE = "42P01";

export async function checkSchema(): Promise<SchemaStatus> {
  let supabase;
  try {
    supabase = await createSupabaseServerClient();
  } catch {
    return "sin-configurar";
  }

  // `head: true` pide solo el recuento: no trae filas ni datos de nadie. Si
  // RLS no concede nada, devuelve cero, que es una respuesta válida.
  const { error } = await supabase
    .from("lot_state")
    .select("lot_id", { count: "exact", head: true });

  if (!error) return "listo";
  if (error.code === UNDEFINED_TABLE) return "sin-migrar";

  // Cualquier otro error se trata como falta de acceso y no se detalla: el
  // mensaje de la base no debe llegar al usuario.
  return "sin-acceso";
}

export const SCHEMA_STATUS_MESSAGES: Record<SchemaStatus, string> = {
  listo: "La base de datos responde.",
  "sin-migrar":
    "Las migraciones de supabase/migrations/ todavía no se han aplicado a este proyecto, así que no hay dónde guardar lotes.",
  "sin-configurar":
    "Falta la configuración de Supabase en este entorno (ver .env.example).",
  "sin-acceso":
    "La base respondió con un error. Revisa las políticas y los permisos del proyecto.",
};
