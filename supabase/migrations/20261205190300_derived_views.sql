-- ECORIA — Vistas derivadas del historial
--
-- Aquí se calcula el estado. No se almacena en ninguna parte: si el historial
-- no lo respalda, el estado no existe.
--
-- Las tres vistas se crean con `security_invoker = true`, de modo que las
-- políticas RLS de las tablas subyacentes siguen aplicándose a quien consulta.
-- Sin esa opción una vista se evaluaría con los permisos de su propietario y
-- sería un agujero por el que leer lotes ajenos. Requiere PostgreSQL 15 o
-- superior.

-- ---------------------------------------------------------------------------
-- lot_state — una fila por lote
-- ---------------------------------------------------------------------------

create view public.lot_state
with (security_invoker = true)
as
with ev as (
  select
    e.lot_id,
    bool_or(e.event_type = 'lot_created') as has_created,
    bool_or(e.event_type = 'separated') as has_separated,
    bool_or(e.event_type = 'delivery_declared') as has_delivery,
    bool_or(e.event_type = 'pickup_confirmed') as has_pickup,
    bool_or(e.event_type = 'reception_confirmed') as has_reception,
    bool_or(e.event_type = 'reception_rejected') as has_rejection,
    bool_or(e.event_type = 'destination_recorded') as has_destination,
    bool_or(e.event_type = 'valorization_confirmed') as has_valorization,

    -- El índice único (lot_id, event_type) garantiza como máximo una fila por
    -- tipo, así que estos agregados eligen entre un solo candidato.
    -- array_agg()[1] y no max(): PostgreSQL no define max() para los tipos
    -- enumerados propios, y usar max() sobre ellos no compilaría.
    max(e.received_value) filter (where e.event_type = 'reception_confirmed') as received_value,
    (array_agg(e.received_unit) filter (where e.event_type = 'reception_confirmed'))[1] as received_unit,
    (array_agg(e.received_measurement) filter (where e.event_type = 'reception_confirmed'))[1] as received_measurement,
    (array_agg(e.destination_kind) filter (where e.event_type = 'destination_recorded'))[1] as destination_kind,
    max(e.destination_note) filter (where e.event_type = 'destination_recorded') as destination_note,
    max(e.rejection_reason) filter (where e.event_type = 'reception_rejected') as rejection_reason,

    max(e.occurred_at) filter (where e.event_type = 'separated') as separated_at,
    max(e.occurred_at) filter (where e.event_type = 'delivery_declared') as delivery_declared_at,
    max(e.occurred_at) filter (where e.event_type = 'pickup_confirmed') as pickup_confirmed_at,
    max(e.occurred_at) filter (where e.event_type = 'reception_confirmed') as reception_confirmed_at,
    max(e.occurred_at) filter (where e.event_type = 'reception_rejected') as rejected_at,
    max(e.occurred_at) filter (where e.event_type = 'destination_recorded') as destination_recorded_at,
    max(e.occurred_at) filter (where e.event_type = 'valorization_confirmed') as valorized_at
  from public.lot_events e
  group by e.lot_id
)
select
  l.id as lot_id,
  l.code,
  l.created_by,
  l.waste_type,
  l.note,
  l.created_at,

  -- Declarada y recibida, lado a lado y por separado. Las unidades y la
  -- procedencia viajan con cada cantidad: ninguna columna las mezcla.
  l.declared_value,
  l.declared_unit,
  l.declared_measurement,
  ev.received_value,
  ev.received_unit,
  ev.received_measurement,

  ev.destination_kind,
  ev.destination_note,
  ev.rejection_reason,

  ev.separated_at,
  ev.delivery_declared_at,
  ev.pickup_confirmed_at,
  ev.reception_confirmed_at,
  ev.rejected_at,
  ev.destination_recorded_at,
  ev.valorized_at,

  coalesce(ev.has_rejection, false) as rejected,

  -- `registrado` es autodeclarado; `confirmado` lo verificó una contraparte.
  -- La distinción se expresa aquí y la interfaz no debe colapsarla.
  case when coalesce(ev.has_created, false)
    then 'registrado' else 'pendiente' end::public.stage_status as stage_generado,

  case when coalesce(ev.has_separated, false)
    then 'registrado' else 'pendiente' end::public.stage_status as stage_separado,

  -- El puesto declara la entrega; la recolección la confirma.
  case
    when coalesce(ev.has_pickup, false) then 'confirmado'
    when coalesce(ev.has_delivery, false) then 'registrado'
    else 'pendiente'
  end::public.stage_status as stage_entregado,

  case when coalesce(ev.has_reception, false)
    then 'confirmado' else 'pendiente' end::public.stage_status as stage_recibido,

  -- Nunca `registrado`: el aprovechamiento solo existe confirmado, y solo con
  -- recepción confirmada y destino registrado detrás.
  case when coalesce(ev.has_valorization, false)
    then 'confirmado' else 'pendiente' end::public.stage_status as stage_aprovechado,

  -- Un destino registrado sin aprovechamiento confirmado deja el lote en
  -- `recibido`. Registrar el destino no avanza la etapa.
  case
    when coalesce(ev.has_valorization, false) then 'aprovechado'
    when coalesce(ev.has_reception, false) then 'recibido'
    when coalesce(ev.has_pickup, false) or coalesce(ev.has_delivery, false) then 'entregado'
    when coalesce(ev.has_separated, false) then 'separado'
    else 'generado'
  end as current_stage,

  coalesce(ev.has_destination, false) as has_destination
from public.waste_lots l
left join ev on ev.lot_id = l.id;

comment on view public.lot_state is
  'Estado derivado del historial. No hay columna status almacenada en ninguna tabla.';

grant select on public.lot_state to authenticated;

-- ---------------------------------------------------------------------------
-- lot_quantity_balance — cantidades agrupadas
-- ---------------------------------------------------------------------------

-- La clave de agrupación incluye origen, unidad y procedencia. Consecuencias
-- buscadas: los kilos no se suman con las bolsas, una estimación no se suma
-- con un pesaje, y lo declarado no se suma con lo recibido. No existe ninguna
-- columna «total general», porque no habría forma honesta de calcularla.
create view public.lot_quantity_balance
with (security_invoker = true)
as
select
  'declarada'::text as origen,
  s.declared_unit as unidad,
  s.declared_measurement as procedencia,
  count(*)::bigint as lotes,
  sum(s.declared_value) as total
from public.lot_state s
where not s.rejected
group by s.declared_unit, s.declared_measurement

union all

select
  'recibida'::text as origen,
  s.received_unit as unidad,
  s.received_measurement as procedencia,
  count(*)::bigint as lotes,
  sum(s.received_value) as total
from public.lot_state s
where s.received_value is not null
group by s.received_unit, s.received_measurement;

comment on view public.lot_quantity_balance is
  'Cantidades por (origen, unidad, procedencia). Nunca suma entre grupos.';

grant select on public.lot_quantity_balance to authenticated;

-- ---------------------------------------------------------------------------
-- lot_stage_tally — recuento por etapa
-- ---------------------------------------------------------------------------

-- Cuenta LOTES, no cantidades, y las etapas no se acumulan entre sí: cada
-- lote aparece una sola vez, en la etapa a la que llegó. Sumar las filas de
-- esta vista da el número de lotes, que es un número con sentido; sumar
-- cantidades a través de etapas no lo tendría.
create view public.lot_stage_tally
with (security_invoker = true)
as
select
  s.current_stage as etapa,
  s.rejected,
  count(*)::bigint as lotes
from public.lot_state s
group by s.current_stage, s.rejected;

comment on view public.lot_stage_tally is
  'Recuento de lotes por etapa alcanzada. Cuenta lotes, nunca cantidades.';

grant select on public.lot_stage_tally to authenticated;
