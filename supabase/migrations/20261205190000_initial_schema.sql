-- ECORIA — Esquema inicial de trazabilidad
--
-- Principio: el estado de un lote NO se almacena. Se deriva del historial de
-- eventos. No existe ninguna columna `status` que un cliente pueda escribir.
--
-- Tres tablas con mutabilidad distinta:
--   waste_lots       la declaración de origen. Inmutable.
--   lot_events       el historial. Solo se añade.
--   lot_assignments  quién está autorizado sobre un lote concreto.
--
-- Esta migración crea estructura. Los permisos están en la migración siguiente
-- y las transiciones en la tercera. Ninguna tabla queda accesible hasta que se
-- apliquen las tres.

-- ---------------------------------------------------------------------------
-- Esquema interno
-- ---------------------------------------------------------------------------

-- Los predicados de autorización viven aquí y no en `public`, porque Supabase
-- expone `public` a la API REST. Un esquema no expuesto no es alcanzable por
-- PostgREST: nadie puede invocarlos directamente desde el navegador, aunque
-- las políticas RLS sí los evalúan.
create schema if not exists ecoria;

comment on schema ecoria is
  'Predicados de autorización. Deliberadamente NO expuesto a la API: no añadir a db.schemas.';

-- ---------------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------------

-- El rol no es texto libre: un valor fuera de esta lista no entra en la tabla.
create type public.user_role as enum (
  'merchant',   -- puesto del mercado que genera y separa
  'collector',  -- recolección: confirma el retiro
  'receiver',   -- destino: confirma recepción y aprovechamiento
  'admin'       -- administración del mercado
);

create type public.waste_type as enum ('frutas', 'verduras', 'mixto', 'otros');

-- Unidades reales de un puesto. No todos tienen balanza.
create type public.quantity_unit as enum ('kg', 'bolsas', 'canastos');

-- Una estimación y un pesaje son datos de calidad distinta. Nunca se mezclan.
create type public.measurement_kind as enum ('estimada', 'pesada');

-- Categorías genéricas: no nombramos organizaciones reales.
create type public.destination_kind as enum (
  'compostaje',
  'alimentacion-animal',
  'biodigestion',
  'otro'
);

-- `registrado` es lo que alguien declara sobre su propia acción.
-- `confirmado` es lo que una contraparte verifica. No son equivalentes.
create type public.stage_status as enum ('pendiente', 'registrado', 'confirmado');

create type public.lot_event_type as enum (
  'lot_created',
  'separated',
  'delivery_declared',
  'pickup_confirmed',
  'reception_confirmed',
  'reception_rejected',
  'destination_recorded',
  'valorization_confirmed'
);

create type public.lot_participant_role as enum ('collector', 'receiver');

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,

  -- Mínimo privilegio por defecto. El rol NO se toma nunca de los metadatos
  -- del usuario: esos son escribibles desde el cliente. Lo asigna quien
  -- administra, mediante public.set_profile_role().
  role public.user_role not null default 'merchant',

  display_name text not null,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint profiles_display_name_length
    check (char_length(btrim(display_name)) between 2 and 80)
);

comment on table public.profiles is
  'Un perfil por usuario de auth.users. El rol es el eje de toda la autorización.';
comment on column public.profiles.role is
  'Solo modificable por public.set_profile_role(). Protegido por grant de columna y por disparador.';

-- Usado por los predicados de autorización.
create index profiles_role_idx on public.profiles (role);

-- ---------------------------------------------------------------------------
-- waste_lots
-- ---------------------------------------------------------------------------

create sequence public.waste_lot_code_seq as bigint minvalue 1 start 1;

create table public.waste_lots (
  id uuid primary key default gen_random_uuid(),

  -- Identificador legible para hablar de un lote en el mercado.
  code text not null,

  created_by uuid not null references public.profiles (id) on delete restrict,

  waste_type public.waste_type not null,

  -- La cantidad declarada por el puesto. Las tres columnas van juntas y no se
  -- convierten entre sí: 4 bolsas estimadas no son 20 kg pesados.
  declared_value numeric(10, 2) not null,
  declared_unit public.quantity_unit not null,
  declared_measurement public.measurement_kind not null,

  note text,

  -- Del servidor. El cliente no puede fijar la fecha de un lote.
  created_at timestamptz not null default now(),

  constraint waste_lots_code_unique unique (code),
  constraint waste_lots_code_format check (code ~ '^ECO-[0-9]{4}-[0-9]{6,}$'),
  constraint waste_lots_declared_value_range
    check (declared_value > 0 and declared_value <= 100000),
  constraint waste_lots_note_length
    check (note is null or char_length(btrim(note)) between 1 and 280)
);

comment on table public.waste_lots is
  'Declaración de origen de un lote. Inmutable: no hay política de UPDATE para nadie.';
comment on column public.waste_lots.declared_value is
  'Cantidad declarada. NUNCA se sobrescribe con la recibida: esa vive en su evento.';

create index waste_lots_created_by_idx on public.waste_lots (created_by);
create index waste_lots_created_at_idx on public.waste_lots (created_at desc);

-- ---------------------------------------------------------------------------
-- lot_events
-- ---------------------------------------------------------------------------

create table public.lot_events (
  id uuid primary key default gen_random_uuid(),
  lot_id uuid not null references public.waste_lots (id) on delete cascade,
  event_type public.lot_event_type not null,

  -- Resuelto desde auth.uid() en las funciones de transición, nunca recibido
  -- como argumento: no se puede registrar un evento en nombre de otro.
  actor_id uuid not null references public.profiles (id) on delete restrict,

  -- Del servidor. No hay INSERT directo, así que no hay forma de antedatar.
  occurred_at timestamptz not null default now(),

  -- Datos de 'reception_confirmed'.
  received_value numeric(10, 2),
  received_unit public.quantity_unit,
  received_measurement public.measurement_kind,

  -- Dato de 'reception_rejected'.
  rejection_reason text,

  -- Datos de 'destination_recorded'.
  destination_kind public.destination_kind,
  destination_note text,

  -- Cada carga útil pertenece exactamente a su tipo de evento. Un evento mal
  -- formado no entra ni por un error de programación.
  constraint lot_events_reception_payload check (
    (event_type = 'reception_confirmed') = (received_value is not null)
    and (received_value is null) = (received_unit is null)
    and (received_value is null) = (received_measurement is null)
  ),
  constraint lot_events_received_value_range
    check (received_value is null or (received_value > 0 and received_value <= 100000)),

  constraint lot_events_rejection_payload check (
    (event_type = 'reception_rejected') = (rejection_reason is not null)
  ),
  constraint lot_events_rejection_reason_length
    check (rejection_reason is null or char_length(btrim(rejection_reason)) between 5 and 280),

  constraint lot_events_destination_payload check (
    (event_type = 'destination_recorded') = (destination_kind is not null)
    and (destination_kind is null) = (destination_note is null)
  ),
  constraint lot_events_destination_note_length
    check (destination_note is null or char_length(btrim(destination_note)) between 3 and 280)
);

comment on table public.lot_events is
  'Historial del lote. Append-only: sin grants de UPDATE/DELETE y con disparador que los rechaza.';

-- Las ocho transiciones ocurren como máximo una vez por lote. Expresarlo como
-- índice único lo hace resistente a carreras: dos peticiones simultáneas que
-- intenten confirmar la misma recepción no pueden ganar las dos, aunque ambas
-- hayan leído el mismo estado previo.
create unique index lot_events_one_per_type_idx on public.lot_events (lot_id, event_type);

create index lot_events_lot_occurred_idx on public.lot_events (lot_id, occurred_at);
create index lot_events_actor_idx on public.lot_events (actor_id);

-- ---------------------------------------------------------------------------
-- lot_assignments
-- ---------------------------------------------------------------------------

-- Sin una fila aquí, un recolector o un receptor no ve el lote. La visibilidad
-- no se deriva del rol: exige rol MÁS asignación explícita para ese lote.
create table public.lot_assignments (
  lot_id uuid not null references public.waste_lots (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  assigned_role public.lot_participant_role not null,
  assigned_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),

  primary key (lot_id, profile_id, assigned_role)
);

comment on table public.lot_assignments is
  'Autorización por lote. La ausencia de fila es denegación de lectura y de escritura.';

create index lot_assignments_profile_idx on public.lot_assignments (profile_id);

-- ---------------------------------------------------------------------------
-- Inmutabilidad
-- ---------------------------------------------------------------------------

-- Un disparador que siempre falla. Respalda la ausencia de grants: si alguien
-- concediera UPDATE o DELETE por error en el futuro, esto sigue cerrando la
-- puerta. El histórico es el producto; borrarlo o reordenarlo destruiría el
-- valor del pasaporte.
create function ecoria.reject_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'La tabla %.% es inmutable: % no está permitido',
    tg_table_schema, tg_table_name, tg_op
    using errcode = 'restrict_violation';
end;
$$;

comment on function ecoria.reject_mutation() is
  'Rechaza toda UPDATE/DELETE. No necesita SECURITY DEFINER: solo lanza una excepción.';

create trigger waste_lots_immutable
  before update or delete on public.waste_lots
  for each row execute function ecoria.reject_mutation();

create trigger lot_events_immutable
  before update or delete on public.lot_events
  for each row execute function ecoria.reject_mutation();

-- ---------------------------------------------------------------------------
-- Guardia del rol
-- ---------------------------------------------------------------------------

-- Tercera capa sobre el rol, independiente del grant de columna y de las
-- políticas RLS: aquí se decide, en la propia tabla, quién puede cambiarlo.
--
-- Sin SECURITY DEFINER a propósito. Consulta public.profiles, y si lo hiciera
-- con los privilegios del invocador quedaría sujeto a RLS, que en esta misma
-- tabla depende de lo que estamos comprobando. Lee el rol del administrador
-- por una ruta que no se puede manipular desde el cliente.
create function ecoria.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller uuid := auth.uid();
  v_caller_role public.user_role;
begin
  new.updated_at := now();

  if new.role is not distinct from old.role then
    return new;
  end if;

  -- Sin sesión: migraciones, semillas y administración fuera del navegador
  -- (service_role). Es un privilegio que ya documentamos como tal; nunca debe
  -- existir en el cliente.
  if v_caller is null then
    return new;
  end if;

  select p.role into v_caller_role from public.profiles p where p.id = v_caller;

  if v_caller_role is distinct from 'admin' then
    raise exception 'El rol solo puede cambiarlo quien administra'
      using errcode = 'insufficient_privilege';
  end if;

  -- Ni siquiera quien administra se promueve a sí mismo: eso convertiría
  -- cualquier cuenta comprometida en una escalada de un solo paso.
  if new.id = v_caller then
    raise exception 'No se puede cambiar el rol de la propia cuenta'
      using errcode = 'insufficient_privilege';
  end if;

  return new;
end;
$$;

create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function ecoria.guard_profile_role();

-- ---------------------------------------------------------------------------
-- Creación de perfil al registrarse
-- ---------------------------------------------------------------------------

-- El rol se fija a 'merchant' por código. NO se lee de raw_user_meta_data:
-- esos metadatos son escribibles desde el cliente, así que leer el rol de ahí
-- sería exactamente la vulnerabilidad que el encargo prohíbe —un usuario
-- eligiéndose el permiso.
create function ecoria.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(
      nullif(btrim(left(new.raw_user_meta_data ->> 'display_name', 80)), ''),
      'Participante'
    ),
    'merchant'
  );
  return new;
end;
$$;

comment on function ecoria.handle_new_user() is
  'Crea el perfil con rol mínimo. Ignora deliberadamente cualquier rol en los metadatos del usuario.';

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function ecoria.handle_new_user();
