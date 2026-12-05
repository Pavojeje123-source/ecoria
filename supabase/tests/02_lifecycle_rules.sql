-- ECORIA — La máquina de estados y quién puede confirmar qué.
--
-- NUNCA EJECUTADA. Ver 00_README.md.
--
-- Cada prueba de aquí corresponde a una de las reglas que, si se rompe, hacen
-- deshonesto el Pasaporte. Las dos centrales son:
--
--   * un lote no se aprovecha porque alguien lo recogiera;
--   * registrar un destino no confirma el aprovechamiento.

begin;
select plan(21);

create or replace function pg_temp.act_as(p_user uuid)
returns void language plpgsql as $$
begin
  perform set_config(
    'request.jwt.claims',
    json_build_object('sub', p_user, 'role', 'authenticated')::text,
    true
  );
  perform set_config('role', 'authenticated', true);
end;
$$;

-- ---------------------------------------------------------------------------
-- Participantes
-- ---------------------------------------------------------------------------

insert into auth.users (id, email, raw_user_meta_data)
values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'puesto@ejemplo.test', '{"display_name":"Puesto"}'),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'recoleccion@ejemplo.test', '{"display_name":"Recolección"}'),
  ('aaaaaaaa-0000-0000-0000-000000000003', 'receptor@ejemplo.test', '{"display_name":"Receptor"}'),
  ('aaaaaaaa-0000-0000-0000-000000000009', 'admin@ejemplo.test', '{"display_name":"Administración"}');

update public.profiles set role = 'collector' where id = 'aaaaaaaa-0000-0000-0000-000000000002';
update public.profiles set role = 'receiver'  where id = 'aaaaaaaa-0000-0000-0000-000000000003';
update public.profiles set role = 'admin'     where id = 'aaaaaaaa-0000-0000-0000-000000000009';

create temporary table t_lot (id uuid);

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000001');
insert into t_lot select public.declare_lot('verduras', 12.5, 'kg', 'estimada', null);

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000009');
select public.assign_lot_participant(
  (select id from t_lot), 'aaaaaaaa-0000-0000-0000-000000000002', 'collector');
select public.assign_lot_participant(
  (select id from t_lot), 'aaaaaaaa-0000-0000-0000-000000000003', 'receiver');

-- ---------------------------------------------------------------------------
-- No se saltan etapas
-- ---------------------------------------------------------------------------

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000001');

select is(
  (select current_stage from public.lot_state where lot_id = (select id from t_lot)),
  'generado',
  'un lote recién declarado está en generado'
);

select is(
  (select stage_generado::text from public.lot_state where lot_id = (select id from t_lot)),
  'registrado',
  'y su primera etapa es registrado, no confirmado: la declaró el propio puesto'
);

select throws_ok(
  $$select public.declare_delivery((select id from t_lot))$$,
  '23514',
  null,
  'no se puede declarar la entrega de un lote que no se separó'
);

select lives_ok(
  $$select public.mark_separated((select id from t_lot))$$,
  'el puesto registra la separación de su propio lote'
);

select throws_ok(
  $$select public.mark_separated((select id from t_lot))$$,
  '23505',
  null,
  'y no la registra dos veces'
);

-- ---------------------------------------------------------------------------
-- Quién confirma el retiro
-- ---------------------------------------------------------------------------

select lives_ok(
  $$select public.declare_delivery((select id from t_lot))$$,
  'el puesto declara la entrega'
);

select is(
  (select stage_entregado::text from public.lot_state where lot_id = (select id from t_lot)),
  'registrado',
  'entregado queda REGISTRADO: lo dijo el puesto, nadie lo ha verificado'
);

select throws_ok(
  $$select public.confirm_pickup((select id from t_lot))$$,
  '42501',
  null,
  'el puesto NO puede confirmar el retiro de su propio lote'
);

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000003');
select throws_ok(
  $$select public.confirm_pickup((select id from t_lot))$$,
  '42501',
  null,
  'tampoco el receptor: confirmar el retiro es de la recolección'
);

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000002');
select lives_ok(
  $$select public.confirm_pickup((select id from t_lot))$$,
  'la recolección asignada sí confirma el retiro'
);

select is(
  (select stage_entregado::text from public.lot_state where lot_id = (select id from t_lot)),
  'confirmado',
  'y entonces entregado pasa a CONFIRMADO: lo verificó una contraparte'
);

-- ---------------------------------------------------------------------------
-- Recepción: actor distinto del retiro
-- ---------------------------------------------------------------------------

-- Este es el único camino por el que la misma persona podría firmar los dos
-- pasos: administración le cambia el rol en medio. La comprobación existe
-- justamente para ese caso.
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000009');
select public.set_profile_role('aaaaaaaa-0000-0000-0000-000000000002', 'receiver');
select public.assign_lot_participant(
  (select id from t_lot), 'aaaaaaaa-0000-0000-0000-000000000002', 'receiver');

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000002');
select throws_ok(
  $$select public.confirm_reception((select id from t_lot), 10, 'kg', 'pesada')$$,
  '42501',
  null,
  'quien confirmó el retiro no confirma la recepción, ni tras cambiarle el rol'
);

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000003');
select lives_ok(
  $$select public.confirm_reception((select id from t_lot), 9.75, 'kg', 'pesada')$$,
  'otro receptor asignado sí confirma la recepción'
);

-- ---------------------------------------------------------------------------
-- Las cantidades no se sobrescriben
-- ---------------------------------------------------------------------------

select is(
  (select declared_value from public.lot_state where lot_id = (select id from t_lot)),
  12.50::numeric,
  'la cantidad declarada sigue siendo la declarada después de la recepción'
);

select is(
  (select received_value from public.lot_state where lot_id = (select id from t_lot)),
  9.75::numeric,
  'y la recibida se guarda aparte, con su propio valor'
);

select is(
  (select declared_measurement::text || '/' || received_measurement::text
     from public.lot_state where lot_id = (select id from t_lot)),
  'estimada/pesada',
  'una estimación y un pesaje conviven sin confundirse'
);

-- ---------------------------------------------------------------------------
-- Aprovechamiento: la regla central
-- ---------------------------------------------------------------------------

select throws_ok(
  $$select public.confirm_valorization((select id from t_lot))$$,
  '23514',
  null,
  'recibido NO es aprovechado: sin destino registrado, el aprovechamiento falla'
);

select lives_ok(
  $$select public.record_destination((select id from t_lot), 'compostaje', 'pila municipal de prueba')$$,
  'el receptor registra el destino'
);

select is(
  (select current_stage from public.lot_state where lot_id = (select id from t_lot)),
  'recibido',
  'registrar el destino NO avanza la etapa: sigue en recibido'
);

select lives_ok(
  $$select public.confirm_valorization((select id from t_lot))$$,
  'con recepción confirmada y destino registrado, ahora sí'
);

select is(
  (select current_stage from public.lot_state where lot_id = (select id from t_lot)),
  'aprovechado',
  'y solo entonces el lote está aprovechado'
);

select * from finish();
rollback;
