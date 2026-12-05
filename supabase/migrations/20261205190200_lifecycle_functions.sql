-- ECORIA — Funciones de transición del ciclo de vida de un lote
--
-- El cliente no tiene ningún grant de escritura sobre waste_lots, lot_events
-- ni lot_assignments. Estas funciones son la única forma de escribir, y cada
-- una valida en este orden:
--
--   1. que exista una sesión (auth.uid() no nulo),
--   2. que el actor tenga el rol requerido,
--   3. que esté autorizado sobre ese lote (dueño o asignación),
--   4. que el historial permita la transición,
--   5. que los datos aportados sean válidos y estén dentro de los límites.
--
-- ¿Por qué SECURITY DEFINER? Porque el invocador no tiene permiso de INSERT:
-- esa es precisamente la propiedad que se busca. Una superficie de escritura
-- estrecha y auditable en lugar de INSERT libre con políticas.
--
-- Cómo se evita la escalada de privilegios, en todas sin excepción:
--
--   * `set search_path = ''`. Ningún nombre se resuelve por contexto; todo va
--     cualificado (public.lot_events, auth.uid(), ecoria.has_event). Un
--     esquema malicioso en el search_path del invocador no cambia nada.
--   * El actor NUNCA es un argumento. Siempre sale de auth.uid(). No existe
--     ninguna forma de pedir «registra este evento como si fuera otra
--     persona».
--   * Sin SQL dinámico. No hay EXECUTE de cadenas, así que los parámetros no
--     pueden inyectar nada.
--   * No conceden lectura adicional: devuelven el uuid del evento creado, no
--     datos de otros usuarios.
--   * EXECUTE revocado de PUBLIC y de anon, concedido solo a authenticated
--     (al final de este archivo).
--
-- No se confía en nada que envíe React. El estado no se recibe: se deriva del
-- historial dentro de la propia transacción.

-- ---------------------------------------------------------------------------
-- Guardias reutilizables
-- ---------------------------------------------------------------------------

create function ecoria.has_event(p_lot_id uuid, p_type public.lot_event_type)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.lot_events e
    where e.lot_id = p_lot_id and e.event_type = p_type
  );
$$;

-- Devuelve el actor. Mensaje único para «no existe» y «no autorizado»: un
-- error distinto para cada caso revelaría qué lotes existen.
create function ecoria.require_owner(p_lot_id uuid, p_actor uuid)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.waste_lots l
    where l.id = p_lot_id and l.created_by = p_actor
  ) then
    raise exception 'Lote no encontrado o no autorizado' using errcode = '42501';
  end if;
end;
$$;

create function ecoria.require_assignment(
  p_lot_id uuid,
  p_actor uuid,
  p_role public.lot_participant_role
)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.lot_assignments a
    where a.lot_id = p_lot_id
      and a.profile_id = p_actor
      and a.assigned_role = p_role
  ) then
    raise exception 'Lote no encontrado o no autorizado' using errcode = '42501';
  end if;

  -- Un comerciante no puede confirmar la recolección ni la recepción de su
  -- propio lote, ni aunque alguien le hubiera creado una asignación.
  if exists (
    select 1 from public.waste_lots l
    where l.id = p_lot_id and l.created_by = p_actor
  ) then
    raise exception 'Quien declara un lote no puede confirmar su retiro ni su recepción'
      using errcode = '42501';
  end if;
end;
$$;

-- Un lote rechazado queda terminado. Ninguna transición lo avanza.
create function ecoria.require_not_rejected(p_lot_id uuid)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if ecoria.has_event(p_lot_id, 'reception_rejected') then
    raise exception 'El lote fue rechazado en recepción y no admite más avances'
      using errcode = '23514';
  end if;
end;
$$;

create function ecoria.require_role(p_role public.user_role)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_role public.user_role;
begin
  if v_actor is null then
    raise exception 'Se requiere una sesión activa' using errcode = '28000';
  end if;

  select p.role into v_role from public.profiles p where p.id = v_actor;

  if v_role is null or v_role is distinct from p_role then
    raise exception 'Operación no permitida para este rol' using errcode = '42501';
  end if;

  return v_actor;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. Declarar un lote
-- ---------------------------------------------------------------------------

create function public.declare_lot(
  p_waste_type public.waste_type,
  p_value numeric,
  p_unit public.quantity_unit,
  p_measurement public.measurement_kind,
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := ecoria.require_role('merchant');
  v_lot_id uuid;
  v_code text;
begin
  if p_value is null or p_value <= 0 or p_value > 100000 then
    raise exception 'La cantidad declarada está fuera del rango permitido'
      using errcode = '23514';
  end if;

  v_code := 'ECO-'
    || to_char(now(), 'YYYY')
    || '-'
    || lpad(nextval('public.waste_lot_code_seq')::text, 6, '0');

  -- La declaración y su evento de creación entran en la misma transacción: no
  -- puede quedar un lote sin historial ni un historial sin lote.
  insert into public.waste_lots (
    code, created_by, waste_type,
    declared_value, declared_unit, declared_measurement, note
  )
  values (
    v_code, v_actor, p_waste_type,
    round(p_value, 2), p_unit, p_measurement,
    nullif(btrim(left(p_note, 280)), '')
  )
  returning id into v_lot_id;

  insert into public.lot_events (lot_id, event_type, actor_id)
  values (v_lot_id, 'lot_created', v_actor);

  return v_lot_id;
end;
$$;

comment on function public.declare_lot(public.waste_type, numeric, public.quantity_unit, public.measurement_kind, text) is
  'Crea un lote y su evento de origen. La cantidad declarada no se sobrescribe nunca.';

-- ---------------------------------------------------------------------------
-- 2. Separación (declarada por el propio puesto)
-- ---------------------------------------------------------------------------

create function public.mark_separated(p_lot_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := ecoria.require_role('merchant');
  v_event uuid;
begin
  perform ecoria.require_owner(p_lot_id, v_actor);
  perform ecoria.require_not_rejected(p_lot_id);

  if ecoria.has_event(p_lot_id, 'separated') then
    raise exception 'La separación ya estaba registrada' using errcode = '23505';
  end if;

  insert into public.lot_events (lot_id, event_type, actor_id)
  values (p_lot_id, 'separated', v_actor)
  returning id into v_event;

  return v_event;
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Entrega (declarada por el puesto: `registrado`, no `confirmado`)
-- ---------------------------------------------------------------------------

create function public.declare_delivery(p_lot_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := ecoria.require_role('merchant');
  v_event uuid;
begin
  perform ecoria.require_owner(p_lot_id, v_actor);
  perform ecoria.require_not_rejected(p_lot_id);

  if not ecoria.has_event(p_lot_id, 'separated') then
    raise exception 'No se puede declarar la entrega de un lote sin separación registrada'
      using errcode = '23514';
  end if;

  if ecoria.has_event(p_lot_id, 'delivery_declared') then
    raise exception 'La entrega ya estaba declarada' using errcode = '23505';
  end if;

  insert into public.lot_events (lot_id, event_type, actor_id)
  values (p_lot_id, 'delivery_declared', v_actor)
  returning id into v_event;

  return v_event;
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. Retiro confirmado (contraparte: recolección)
-- ---------------------------------------------------------------------------

create function public.confirm_pickup(p_lot_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := ecoria.require_role('collector');
  v_event uuid;
begin
  perform ecoria.require_assignment(p_lot_id, v_actor, 'collector');
  perform ecoria.require_not_rejected(p_lot_id);

  if not ecoria.has_event(p_lot_id, 'delivery_declared') then
    raise exception 'No se puede confirmar el retiro de un lote que no fue entregado'
      using errcode = '23514';
  end if;

  if ecoria.has_event(p_lot_id, 'pickup_confirmed') then
    raise exception 'El retiro ya estaba confirmado' using errcode = '23505';
  end if;

  insert into public.lot_events (lot_id, event_type, actor_id)
  values (p_lot_id, 'pickup_confirmed', v_actor)
  returning id into v_event;

  return v_event;
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. Recepción confirmada (contraparte: receptor)
-- ---------------------------------------------------------------------------

-- La cantidad recibida entra como dato nuevo en su propio evento. Puede
-- diferir de la declarada, y esa diferencia es información valiosa: no se
-- corrige, no se oculta y no sobrescribe nada.
create function public.confirm_reception(
  p_lot_id uuid,
  p_value numeric,
  p_unit public.quantity_unit,
  p_measurement public.measurement_kind
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := ecoria.require_role('receiver');
  v_event uuid;
begin
  perform ecoria.require_assignment(p_lot_id, v_actor, 'receiver');
  perform ecoria.require_not_rejected(p_lot_id);

  if not ecoria.has_event(p_lot_id, 'pickup_confirmed') then
    raise exception 'No se puede confirmar la recepción sin un retiro confirmado'
      using errcode = '23514';
  end if;

  if ecoria.has_event(p_lot_id, 'reception_confirmed') then
    raise exception 'La recepción ya estaba confirmada' using errcode = '23505';
  end if;

  -- La recolección y la recepción exigen actores autorizados DISTINTOS. Quien
  -- confirmó el retiro no puede confirmar también que llegó, ni aunque tuviera
  -- los dos roles: sería una cadena de custodia de una sola firma.
  if exists (
    select 1 from public.lot_events e
    where e.lot_id = p_lot_id
      and e.event_type = 'pickup_confirmed'
      and e.actor_id = v_actor
  ) then
    raise exception 'La recepción debe confirmarla alguien distinto de quien confirmó el retiro'
      using errcode = '42501';
  end if;

  if p_value is null or p_value <= 0 or p_value > 100000 then
    raise exception 'La cantidad recibida está fuera del rango permitido'
      using errcode = '23514';
  end if;

  insert into public.lot_events (
    lot_id, event_type, actor_id,
    received_value, received_unit, received_measurement
  )
  values (
    p_lot_id, 'reception_confirmed', v_actor,
    round(p_value, 2), p_unit, p_measurement
  )
  returning id into v_event;

  return v_event;
end;
$$;

comment on function public.confirm_reception(uuid, numeric, public.quantity_unit, public.measurement_kind) is
  'Registra la cantidad recibida como dato independiente de la declarada. Exige actor distinto del que confirmó el retiro.';

-- ---------------------------------------------------------------------------
-- 6. Recepción rechazada
-- ---------------------------------------------------------------------------

create function public.reject_reception(p_lot_id uuid, p_reason text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := ecoria.require_role('receiver');
  v_reason text := nullif(btrim(left(p_reason, 280)), '');
  v_event uuid;
begin
  perform ecoria.require_assignment(p_lot_id, v_actor, 'receiver');

  if not ecoria.has_event(p_lot_id, 'pickup_confirmed') then
    raise exception 'No se puede rechazar un lote sin un retiro confirmado'
      using errcode = '23514';
  end if;

  if ecoria.has_event(p_lot_id, 'reception_confirmed')
     or ecoria.has_event(p_lot_id, 'reception_rejected') then
    raise exception 'La recepción de este lote ya estaba resuelta' using errcode = '23505';
  end if;

  -- Un rechazo sin motivo no sirve de nada a quien declaró el lote: es la
  -- única información que le permite corregir la próxima vez.
  if v_reason is null or char_length(v_reason) < 5 then
    raise exception 'El rechazo requiere un motivo de al menos 5 caracteres'
      using errcode = '23514';
  end if;

  insert into public.lot_events (lot_id, event_type, actor_id, rejection_reason)
  values (p_lot_id, 'reception_rejected', v_actor, v_reason)
  returning id into v_event;

  return v_event;
end;
$$;

-- ---------------------------------------------------------------------------
-- 7. Destino registrado
-- ---------------------------------------------------------------------------

-- Registrar un destino NO confirma el aprovechamiento. Son dos llamadas
-- distintas, y la de aprovechamiento exige que esta haya ocurrido.
create function public.record_destination(
  p_lot_id uuid,
  p_kind public.destination_kind,
  p_note text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := ecoria.require_role('receiver');
  v_note text := nullif(btrim(left(p_note, 280)), '');
  v_event uuid;
begin
  perform ecoria.require_assignment(p_lot_id, v_actor, 'receiver');
  perform ecoria.require_not_rejected(p_lot_id);

  if not ecoria.has_event(p_lot_id, 'reception_confirmed') then
    raise exception 'No se puede registrar un destino sin recepción confirmada'
      using errcode = '23514';
  end if;

  if ecoria.has_event(p_lot_id, 'destination_recorded') then
    raise exception 'El destino ya estaba registrado' using errcode = '23505';
  end if;

  if v_note is null or char_length(v_note) < 3 then
    raise exception 'El destino requiere una descripción de al menos 3 caracteres'
      using errcode = '23514';
  end if;

  insert into public.lot_events (
    lot_id, event_type, actor_id, destination_kind, destination_note
  )
  values (p_lot_id, 'destination_recorded', v_actor, p_kind, v_note)
  returning id into v_event;

  return v_event;
end;
$$;

comment on function public.record_destination(uuid, public.destination_kind, text) is
  'Registra el destino. NO avanza la etapa: el aprovechamiento necesita public.confirm_valorization().';

-- ---------------------------------------------------------------------------
-- 8. Aprovechamiento confirmado
-- ---------------------------------------------------------------------------

-- La regla central del Pasaporte. Un residuo recogido no es un residuo
-- aprovechado: esto solo se puede registrar con recepción confirmada por la
-- contraparte Y un destino ya registrado. Nunca por el simple hecho de que el
-- lote existiera, se separara o se recogiera.
create function public.confirm_valorization(p_lot_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := ecoria.require_role('receiver');
  v_event uuid;
begin
  perform ecoria.require_assignment(p_lot_id, v_actor, 'receiver');
  perform ecoria.require_not_rejected(p_lot_id);

  if not ecoria.has_event(p_lot_id, 'reception_confirmed') then
    raise exception 'El aprovechamiento requiere una recepción confirmada'
      using errcode = '23514';
  end if;

  if not ecoria.has_event(p_lot_id, 'destination_recorded') then
    raise exception 'El aprovechamiento requiere un destino registrado'
      using errcode = '23514';
  end if;

  if ecoria.has_event(p_lot_id, 'valorization_confirmed') then
    raise exception 'El aprovechamiento ya estaba confirmado' using errcode = '23505';
  end if;

  insert into public.lot_events (lot_id, event_type, actor_id)
  values (p_lot_id, 'valorization_confirmed', v_actor)
  returning id into v_event;

  return v_event;
end;
$$;

-- ---------------------------------------------------------------------------
-- Administración
-- ---------------------------------------------------------------------------

create function public.set_profile_role(p_profile_id uuid, p_role public.user_role)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := ecoria.require_role('admin');
begin
  -- Repetido aquí y en el disparador ecoria.guard_profile_role(): dos capas
  -- que no comparten código.
  if p_profile_id = v_actor then
    raise exception 'No se puede cambiar el rol de la propia cuenta'
      using errcode = '42501';
  end if;

  update public.profiles set role = p_role where id = p_profile_id;

  if not found then
    raise exception 'Perfil no encontrado' using errcode = '42501';
  end if;
end;
$$;

create function public.assign_lot_participant(
  p_lot_id uuid,
  p_profile_id uuid,
  p_role public.lot_participant_role
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := ecoria.require_role('admin');
  v_target_role public.user_role;
  v_owner uuid;
begin
  select l.created_by into v_owner from public.waste_lots l where l.id = p_lot_id;
  if v_owner is null then
    raise exception 'Lote no encontrado' using errcode = '42501';
  end if;

  select p.role into v_target_role from public.profiles p where p.id = p_profile_id;
  if v_target_role is null then
    raise exception 'Perfil no encontrado' using errcode = '42501';
  end if;

  -- La asignación no puede otorgar un permiso que el rol del perfil no tiene.
  if (p_role = 'collector' and v_target_role is distinct from 'collector')
     or (p_role = 'receiver' and v_target_role is distinct from 'receiver') then
    raise exception 'El rol del perfil no corresponde a la asignación solicitada'
      using errcode = '42501';
  end if;

  -- Asignar al propio declarante como contraparte sería anular la separación
  -- de responsabilidades.
  if p_profile_id = v_owner then
    raise exception 'Quien declara un lote no puede ser su contraparte'
      using errcode = '42501';
  end if;

  insert into public.lot_assignments (lot_id, profile_id, assigned_role, assigned_by)
  values (p_lot_id, p_profile_id, p_role, v_actor)
  on conflict (lot_id, profile_id, assigned_role) do nothing;
end;
$$;

create function public.revoke_lot_participant(
  p_lot_id uuid,
  p_profile_id uuid,
  p_role public.lot_participant_role
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := ecoria.require_role('admin');
begin
  -- Quitar la asignación retira el acceso futuro, pero no borra los eventos
  -- que esa persona ya registró: el historial no se reescribe.
  delete from public.lot_assignments a
  where a.lot_id = p_lot_id
    and a.profile_id = p_profile_id
    and a.assigned_role = p_role;
end;
$$;

-- ---------------------------------------------------------------------------
-- Permisos de ejecución
-- ---------------------------------------------------------------------------

-- PostgreSQL concede EXECUTE a PUBLIC en toda función nueva. Se revoca y se
-- concede explícitamente, función por función.
--
-- Deliberadamente NO se usa `revoke execute on all functions in schema public`:
-- esa forma alcanzaría también a cualquier función de extensión instalada en
-- `public` y rompería cosas ajenas a ECORIA. Nombrar cada firma es más largo y
-- no tiene efectos colaterales.
revoke execute on function public.declare_lot(public.waste_type, numeric, public.quantity_unit, public.measurement_kind, text) from public;
revoke execute on function public.mark_separated(uuid) from public;
revoke execute on function public.declare_delivery(uuid) from public;
revoke execute on function public.confirm_pickup(uuid) from public;
revoke execute on function public.confirm_reception(uuid, numeric, public.quantity_unit, public.measurement_kind) from public;
revoke execute on function public.reject_reception(uuid, text) from public;
revoke execute on function public.record_destination(uuid, public.destination_kind, text) from public;
revoke execute on function public.confirm_valorization(uuid) from public;
revoke execute on function public.set_profile_role(uuid, public.user_role) from public;
revoke execute on function public.assign_lot_participant(uuid, uuid, public.lot_participant_role) from public;
revoke execute on function public.revoke_lot_participant(uuid, uuid, public.lot_participant_role) from public;

revoke execute on function ecoria.has_event(uuid, public.lot_event_type) from public;
revoke execute on function ecoria.require_owner(uuid, uuid) from public;
revoke execute on function ecoria.require_assignment(uuid, uuid, public.lot_participant_role) from public;
revoke execute on function ecoria.require_not_rejected(uuid) from public;
revoke execute on function ecoria.require_role(public.user_role) from public;

grant execute on function public.declare_lot(public.waste_type, numeric, public.quantity_unit, public.measurement_kind, text) to authenticated;
grant execute on function public.mark_separated(uuid) to authenticated;
grant execute on function public.declare_delivery(uuid) to authenticated;
grant execute on function public.confirm_pickup(uuid) to authenticated;
grant execute on function public.confirm_reception(uuid, numeric, public.quantity_unit, public.measurement_kind) to authenticated;
grant execute on function public.reject_reception(uuid, text) to authenticated;
grant execute on function public.record_destination(uuid, public.destination_kind, text) to authenticated;
grant execute on function public.confirm_valorization(uuid) to authenticated;
grant execute on function public.set_profile_role(uuid, public.user_role) to authenticated;
grant execute on function public.assign_lot_participant(uuid, uuid, public.lot_participant_role) to authenticated;
grant execute on function public.revoke_lot_participant(uuid, uuid, public.lot_participant_role) to authenticated;

-- Los cinco predicados de `ecoria` creados en este archivo se quedan SIN
-- grant para `authenticated`: solo se invocan desde dentro de las funciones de
-- arriba, donde el usuario efectivo es el propietario de las tablas. Los dos
-- que sí aparecen en políticas RLS (ecoria.is_admin y ecoria.can_view_lot)
-- recibieron su grant en la migración anterior, donde se crean.

-- Las tres funciones administrativas llevan EXECUTE para `authenticated`
-- porque la comprobación del rol ocurre dentro de cada una. Un comerciante que
-- las invoque recibe «Operación no permitida para este rol» y nada más: el
-- permiso no está en el grant, está en el cuerpo.
