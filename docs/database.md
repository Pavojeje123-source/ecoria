# Modelo de datos y permisos

Estado: **migraciones escritas, nunca aplicadas.** Viven en
[`supabase/migrations/`](../supabase/migrations/). No se han ejecutado contra
ningún proyecto, ni local ni remoto, porque el entorno de desarrollo usado no
tiene Docker, ni la CLI de Supabase, ni `psql`.

Qué se verificó sin base de datos:

- Las cuatro migraciones **se analizan sin error con el propio analizador
  sintáctico de PostgreSQL** (`libpg_query`, rama 17): 121 sentencias en total.
  Eso descarta errores de sintaxis, no errores de lógica.
- Las 21 funciones pasaron una auditoría estructural: todas con
  `set search_path = ''`, ninguna con SQL dinámico, ninguna que reciba el
  actor como argumento, todas las referencias a tablas cualificadas con su
  esquema, bloques `begin`/`end` balanceados y todos los `raise exception` con
  `errcode` explícito.

Qué **no** está verificado, y es lo importante: que las políticas RLS
concedan y nieguen lo que este documento dice. Eso solo se demuestra
ejecutándolas. Hasta entonces, el contenido de este documento describe la
intención del diseño, no un comportamiento comprobado.

---

## 1. Principio de diseño

El valor del Pasaporte está en **no poder mentir**. Por eso el modelo separa
tres cosas que suelen colapsarse en una sola tabla:

| Qué | Dónde | Mutabilidad |
| --- | --- | --- |
| Lo que alguien **declaró** al crear el lote | `waste_lots` | Inmutable |
| Lo que **ocurrió después**, y quién lo confirmó | `lot_events` | Solo se añade |
| En qué **estado está** ahora | vista `lot_state` | Derivado, nunca almacenado |

No existe una columna `status` que alguien pueda escribir. El estado se calcula
a partir del historial. Si el historial no lo respalda, el estado no existe.

## 2. Tablas y relaciones

```
auth.users (Supabase Auth)
     │ 1:1
     ▼
  profiles ──────────┐
   id (= auth.uid)   │ created_by (1:N)
   role              │
   display_name      ▼
                 waste_lots ──────────┐
                  id                  │ lot_id (1:N)
                  code (único)        ▼
                  waste_type       lot_events  ← solo INSERT,nunca UPDATE/DELETE
                  declared_value    id
                  declared_unit     event_type
                  declared_meas.    actor_id ──► profiles
                  created_by        occurred_at (del servidor)
                  created_at        received_value / unit / measurement
                       │            rejection_reason
                       │            destination_kind / note
                       │
                       │ lot_id (1:N)
                       ▼
                 lot_assignments
                  lot_id + profile_id (clave compuesta)
                  assigned_role  (collector | receiver)
                  assigned_by ──► profiles
```

### `profiles`

Un perfil por usuario de `auth.users`, con el mismo `id`. Contiene el **rol**,
que es el eje de toda la autorización.

Roles: `merchant`, `collector`, `receiver`, `admin`.

**Un usuario nunca puede cambiar su propio rol.** Se impide por dos vías
independientes, para que fallar una no abra la puerta:

1. **Grant a nivel de columna:** `authenticated` no tiene `UPDATE` sobre la
   columna `role`. Solo sobre `display_name`.
2. **Disparador:** cualquier `UPDATE` que modifique `role` se rechaza salvo que
   lo ejecute la función administrativa prevista.

Tampoco hay registro público: los perfiles se crean por invitación, y el rol
inicial lo asigna quien administra.

### `waste_lots`

La **declaración de origen**, y nada más. Una vez creada no se modifica: no hay
política de `UPDATE` para nadie.

- `code` — identificador legible (`ECO-2026-000123`), de una secuencia, único.
- `declared_value`, `declared_unit`, `declared_measurement` — la cantidad tal
  como la declaró el puesto. `unit` es `kg | bolsas | canastos` y
  `measurement` es `estimada | pesada`. **Son columnas distintas y no se
  convierten entre sí.** Una estimación en bolsas no se traduce a kilos en
  ninguna parte del sistema.
- `created_by` — el perfil que lo declaró.
- `created_at` — del servidor, no del cliente.

La cantidad recibida **no vive aquí**. Vive en su evento, para que no pueda
sobrescribir la declarada.

### `lot_events`

El historial. **Append-only**: `authenticated` no tiene `UPDATE` ni `DELETE`, y
además un disparador rechaza ambas operaciones aunque alguien obtuviera el
grant.

Tipos de evento:

| `event_type` | Quién puede | Datos que aporta |
| --- | --- | --- |
| `lot_created` | el comerciante dueño | — (la declaración está en `waste_lots`) |
| `separated` | el comerciante dueño | — |
| `delivery_declared` | el comerciante dueño | — |
| `pickup_confirmed` | un `collector` asignado | — |
| `reception_confirmed` | un `receiver` asignado | cantidad recibida (valor, unidad, procedencia) |
| `reception_rejected` | un `receiver` asignado | motivo (obligatorio) |
| `destination_recorded` | un `receiver` asignado | tipo de destino y descripción |
| `valorization_confirmed` | un `receiver` asignado | — |

`occurred_at` lo pone el servidor con `now()`. El cliente no puede fijar
fechas: no hay grant de `INSERT` directo sobre la tabla.

Restricciones `CHECK` por tipo de evento: un `reception_confirmed` **debe**
traer cantidad completa; un `reception_rejected` **debe** traer motivo; los
eventos que no llevan datos **deben** tener esas columnas en `NULL`. Así un
evento mal formado no entra ni por error de programación.

### `lot_assignments`

Quién, además del comerciante dueño, está autorizado sobre un lote concreto.
Sin una fila aquí, un recolector o un receptor **no ve el lote**.

Esto responde a «no permitas que todos los usuarios vean todos los registros»:
la visibilidad no se deriva del rol, sino del rol **más** una asignación
explícita para ese lote.

## 3. Permisos por rol

Lectura (`SELECT`):

| Rol | Qué lotes ve |
| --- | --- |
| `merchant` | Solo los que él declaró |
| `collector` | Solo los que tiene asignados |
| `receiver` | Solo los que tiene asignados |
| `admin` | Todos |
| anónimo | **Ninguno.** Sin grants, sin políticas |

Escritura: **nadie tiene `INSERT`, `UPDATE` ni `DELETE` directo** sobre
`waste_lots`, `lot_events` ni `lot_assignments`. Toda escritura pasa por las
funciones de la sección 4.

| Acción | `merchant` | `collector` | `receiver` | `admin` |
| --- | --- | --- | --- | --- |
| Declarar un lote | Sí, propio | No | No | No |
| Declarar separación | Sí, propio | No | No | No |
| Declarar entrega | Sí, propio | No | No | No |
| Confirmar retiro | **No** | Sí, asignado | No | No |
| Confirmar recepción | **No** | No | Sí, asignado | No |
| Rechazar recepción | No | No | Sí, asignado | No |
| Registrar destino | No | No | Sí, asignado | No |
| Confirmar aprovechamiento | **No** | No | Sí, asignado | No |
| Asignar participantes | No | No | No | Sí |
| Cambiar roles | No | No | No | Sí |

Las tres casillas en negrita son la regla 2 del encargo: **un comerciante no
puede confirmar por sí mismo la recolección ni la recepción de su propio
lote.** Y hay una cuarta condición que no se ve en la tabla: quien confirma la
recepción **no puede ser la misma persona** que confirmó el retiro, aunque
tuviera los dos roles.

## 4. Funciones de transición

Son la única forma de escribir. Cada una valida, en este orden:

1. Que exista una sesión (`auth.uid()` no nulo).
2. Que el actor tenga el rol requerido.
3. Que esté autorizado sobre ese lote (dueño o asignación).
4. Que el estado actual del historial permita la transición.
5. Que los datos aportados sean válidos y estén dentro de los límites.

| Función | Precondición sobre el historial |
| --- | --- |
| `declare_lot` | — |
| `mark_separated` | existe `lot_created`, no existe `separated` |
| `declare_delivery` | existe `separated`, no existe `delivery_declared` |
| `confirm_pickup` | existe `delivery_declared`, no existe `pickup_confirmed` |
| `confirm_reception` | existe `pickup_confirmed`, no hay recepción ni rechazo, actor ≠ quien confirmó el retiro |
| `reject_reception` | existe `pickup_confirmed`, no hay recepción ni rechazo, motivo no vacío |
| `record_destination` | existe `reception_confirmed`, no hay rechazo |
| `confirm_valorization` | existe `reception_confirmed` **y** `destination_recorded`, no hay rechazo, no está ya confirmado |

La última fila es la regla central: **registrar un destino no confirma el
aprovechamiento**. Son dos llamadas distintas y la segunda exige que la primera
haya ocurrido.

Un lote rechazado queda terminado: ninguna función acepta avanzarlo.

### Por qué son `SECURITY DEFINER`

Porque el cliente **no tiene ningún grant de escritura**. Si las funciones
corrieran con los permisos del invocador, no podrían insertar nada. Esa es
justamente la propiedad que queremos: una superficie de escritura estrecha y
auditable en lugar de `INSERT` libre con políticas.

Cómo se evita la escalada de privilegios:

- **`SET search_path = ''`** en todas. Ningún nombre se resuelve por contexto;
  todo va cualificado (`public.lot_events`, `auth.uid()`).
- **El actor nunca es un argumento.** Se toma siempre de `auth.uid()`. No se
  puede pedir «inserta este evento como si fuera otro».
- **Sin SQL dinámico.** No hay `EXECUTE` de cadenas, así que no hay inyección
  posible a través de los parámetros.
- **`EXECUTE` revocado de `public` y `anon`**, concedido solo a
  `authenticated`.
- **No conceden lectura adicional.** Devuelven el `id` del evento o del lote,
  no datos de otros usuarios.
- Las funciones de predicado (las que solo consultan el historial) son
  `STABLE` y no escriben nada.

## 5. Vistas derivadas

- **`lot_state`** — una fila por lote con la etapa alcanzada, el estado de cada
  etapa (`pendiente | registrado | confirmado`), la cantidad recibida, el
  destino y el rechazo si existe. Calculada desde `lot_events`.
- **`lot_quantity_balance`** — cantidades agrupadas por
  `(origen, unidad, procedencia)`. **Ninguna vista suma entre unidades ni entre
  estimación y pesaje**, y las etapas se cuentan en lotes, nunca en cantidades.
  Es la misma regla que ya cumple `src/lib/demo/balance.ts`, reimpuesta en SQL.

Las vistas se crean con `security_invoker = true`, de modo que las políticas
RLS de las tablas subyacentes siguen aplicándose a quien consulta. Sin eso, una
vista sería un agujero por el que leer lotes ajenos.

## 6. Índices

Sobre las columnas que usan las políticas y los predicados, porque una política
mal indexada se convierte en un problema de rendimiento en cuanto hay datos:

- `waste_lots (created_by)`, `waste_lots (code)` único, `waste_lots (created_at desc)`
- `lot_events (lot_id, occurred_at)`, `lot_events (actor_id)`,
  `lot_events (lot_id, event_type)`
- `lot_assignments (profile_id)`, clave primaria `(lot_id, profile_id, assigned_role)`
- `profiles (role)`

## 7. Datos personales

Se guarda lo mínimo: `display_name` y el rol. No hay teléfono, dirección,
documento de identidad, ubicación ni fotografías. Un registro de lo que genera
cada puesto **es información sensible para quien trabaja ahí**, así que la
visibilidad por defecto es la más estrecha posible y se amplía solo con
asignaciones explícitas.

Antes de recoger datos de comerciantes reales hace falta decidir cuánto tiempo
se conservan y quién puede verlos. Está anotado como pendiente en
[`SECURITY.md`](../SECURITY.md).

## 8. Cómo aplicar las migraciones

En local, con Docker:

```bash
npx supabase start
npx supabase db reset      # aplica migraciones y semillas
npx supabase test db       # ejecuta las pruebas pgTAP de RLS
```

En un proyecto remoto: **requiere una decisión del equipo.** `supabase db push`
es irreversible sobre datos existentes. Revisar antes las migraciones una por
una y tener copia de seguridad.

## 9. Decisión de producto pendiente: quién asigna las contrapartes

Tal como está escrito, **solo quien administra puede asignar un recolector o
un receptor a un lote** (`public.assign_lot_participant`). Es la opción más
estrecha, y por eso es la que se implementó: ninguna otra deja el modelo sin
una vía de lectura demasiado amplia.

Pero tiene una consecuencia práctica incómoda: un comerciante declara un lote
y, hasta que alguien lo asigne, **ningún recolector lo ve**. En un mercado real
eso significa un paso administrativo entre cada lote y su retiro.

Las alternativas, con lo que cuesta cada una:

| Opción | Qué habría que ceder |
| --- | --- |
| Administración asigna (la actual) | Un paso manual por lote |
| El comerciante elige recolector al declarar la entrega | Tendría que poder leer la lista de recolectores: abre un directorio de usuarios que hoy está cerrado |
| Cualquier recolector ve los lotes entregados de su mercado | Rompe «no todos los usuarios ven todos los registros», salvo que se añada el mercado como ámbito y se acote por él |
| Asignación automática por turno de recolección | Hace falta saber cómo se organizan realmente los turnos en el Mercado Campesino, y no lo sabemos |

La tercera es probablemente la correcta, pero exige una entidad que todavía no
existe en el modelo —el mercado o la zona— y, sobre todo, **exige saber cómo
funciona la recolección en la práctica**, que es justamente una de las
preguntas del guion de campo
([`validacion-pasaporte.md`](validacion-pasaporte.md)).

No se decide aquí por no inventar un flujo de trabajo que nadie ha confirmado.
Queda como decisión abierta del equipo.
