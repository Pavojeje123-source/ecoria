-- ECORIA — Historial inmutable y rol no autoasignable.
--
-- NUNCA EJECUTADA. Ver 00_README.md.
--
-- Varias pruebas de aquí se ejecutan como `postgres`, propietario de las
-- tablas, a propósito. El propietario ignora RLS y tiene todos los grants, así
-- que si la operación igualmente falla, lo que la detuvo fue el disparador y
-- no el permiso. Probarlo como `authenticated` demostraría solo que falta el
-- grant, que es la otra capa y ya se comprueba en 01.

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

create or replace function pg_temp.act_as_owner()
returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '', true);
  perform set_config('role', 'postgres', true);
end;
$$;

insert into auth.users (id, email, raw_user_meta_data)
values
  ('bbbbbbbb-0000-0000-0000-000000000001', 'puesto@ejemplo.test', '{"display_name":"Puesto"}'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'recoleccion@ejemplo.test', '{"display_name":"Recolección"}'),
  ('bbbbbbbb-0000-0000-0000-000000000003', 'receptor@ejemplo.test', '{"display_name":"Receptor"}'),
  ('bbbbbbbb-0000-0000-0000-000000000009', 'admin@ejemplo.test', '{"display_name":"Administración"}');

update public.profiles set role = 'collector' where id = 'bbbbbbbb-0000-0000-0000-000000000002';
update public.profiles set role = 'receiver'  where id = 'bbbbbbbb-0000-0000-0000-000000000003';
update public.profiles set role = 'admin'     where id = 'bbbbbbbb-0000-0000-0000-000000000009';

create temporary table t_lot (id uuid);

select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000001');
insert into t_lot select public.declare_lot('mixto', 4, 'bolsas', 'estimada', null);
select public.mark_separated((select id from t_lot));
select public.declare_delivery((select id from t_lot));

select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000009');
select public.assign_lot_participant(
  (select id from t_lot), 'bbbbbbbb-0000-0000-0000-000000000002', 'collector');
select public.assign_lot_participant(
  (select id from t_lot), 'bbbbbbbb-0000-0000-0000-000000000003', 'receiver');

select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000002');
select public.confirm_pickup((select id from t_lot));

-- ---------------------------------------------------------------------------
-- El historial no se corrige ni se borra
-- ---------------------------------------------------------------------------

select pg_temp.act_as_owner();

select throws_ok(
  $$update public.lot_events set occurred_at = now() - interval '3 days'
      where lot_id = (select id from t_lot)$$,
  '23001',
  null,
  'ni el propietario puede antedatar un evento: el disparador lo rechaza'
);

select throws_ok(
  $$update public.lot_events set event_type = 'valorization_confirmed'
      where lot_id = (select id from t_lot) and event_type = 'separated'$$,
  '23001',
  null,
  'ni reescribir qué ocurrió'
);

select throws_ok(
  $$delete from public.lot_events where lot_id = (select id from t_lot)$$,
  '23001',
  null,
  'ni borrar el historial: el histórico es el producto'
);

select throws_ok(
  $$update public.waste_lots set declared_value = 999 where id = (select id from t_lot)$$,
  '23001',
  null,
  'ni cambiar la cantidad declarada después de declararla'
);

select throws_ok(
  $$delete from public.waste_lots where id = (select id from t_lot)$$,
  '23001',
  null,
  'ni borrar un lote'
);

-- Resistencia a carreras: el índice único (lot_id, event_type) impide que dos
-- peticiones simultáneas que leyeron el mismo estado avancen las dos.
select throws_ok(
  $$insert into public.lot_events (lot_id, event_type, actor_id)
    select (select id from t_lot), 'separated', 'bbbbbbbb-0000-0000-0000-000000000001'$$,
  '23505',
  null,
  'un segundo evento del mismo tipo para el mismo lote no entra, ni como propietario'
);

-- ---------------------------------------------------------------------------
-- Eventos mal formados
-- ---------------------------------------------------------------------------

select throws_ok(
  $$insert into public.lot_events (lot_id, event_type, actor_id)
    select (select id from t_lot), 'reception_confirmed', 'bbbbbbbb-0000-0000-0000-000000000003'$$,
  '23514',
  null,
  'una recepción sin cantidad no es un evento válido'
);

select throws_ok(
  $$insert into public.lot_events (lot_id, event_type, actor_id, rejection_reason)
    select (select id from t_lot), 'destination_recorded', 'bbbbbbbb-0000-0000-0000-000000000003', 'motivo que no toca'$$,
  '23514',
  null,
  'ni un destino que traiga un motivo de rechazo: cada carga útil es de su tipo'
);

-- ---------------------------------------------------------------------------
-- El rol no se autoasigna
-- ---------------------------------------------------------------------------

select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000001');

select throws_ok(
  $$update public.profiles set role = 'admin' where id = 'bbbbbbbb-0000-0000-0000-000000000001'$$,
  '42501',
  null,
  'un usuario no se nombra administrador: no tiene el grant sobre la columna role'
);

select throws_ok(
  $$update public.profiles set role = 'receiver' where id = 'bbbbbbbb-0000-0000-0000-000000000001'$$,
  '42501',
  null,
  'ni se cambia a otro rol cualquiera'
);

select throws_ok(
  $$select public.set_profile_role('bbbbbbbb-0000-0000-0000-000000000001', 'admin')$$,
  '42501',
  null,
  'ni por la función administrativa: exige rol admin'
);

-- Esta no lanza error, y es importante entender por qué: la política
-- profiles_update_self deja la fila ajena fuera del alcance de la UPDATE, así
-- que la sentencia es válida y afecta a cero filas. RLS filtra, no rechaza.
select lives_ok(
  $$update public.profiles set display_name = 'Suplantado'
      where id = 'bbbbbbbb-0000-0000-0000-000000000003'$$,
  'cambiar el nombre de otra persona no lanza error...'
);

select pg_temp.act_as_owner();
select is(
  (select display_name from public.profiles where id = 'bbbbbbbb-0000-0000-0000-000000000003'),
  'Receptor',
  '...pero no cambia nada: la fila ajena quedó fuera del alcance'
);
select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000001');

select lives_ok(
  $$update public.profiles set display_name = 'Puesto 14'
      where id = 'bbbbbbbb-0000-0000-0000-000000000001'$$,
  'pero sí su propio nombre'
);

-- ---------------------------------------------------------------------------
-- Ni quien administra se promueve
-- ---------------------------------------------------------------------------

select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000009');

select throws_ok(
  $$select public.set_profile_role('bbbbbbbb-0000-0000-0000-000000000009', 'admin')$$,
  '42501',
  null,
  'administración no cambia su propio rol: una cuenta comprometida no escala sola'
);

select lives_ok(
  $$select public.set_profile_role('bbbbbbbb-0000-0000-0000-000000000001', 'collector')$$,
  'pero sí el de otra cuenta, que es su trabajo'
);

select is(
  (select role::text from public.profiles where id = 'bbbbbbbb-0000-0000-0000-000000000001'),
  'collector',
  'y el cambio queda aplicado'
);

-- ---------------------------------------------------------------------------
-- Un rechazo termina el recorrido
-- ---------------------------------------------------------------------------

select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000003');

select throws_ok(
  $$select public.reject_reception((select id from t_lot), 'mal')$$,
  '23514',
  null,
  'un rechazo sin motivo utilizable no se acepta: el motivo es la única pista que recibe el puesto'
);

select lives_ok(
  $$select public.reject_reception((select id from t_lot), 'Venía mezclado con plástico')$$,
  'con motivo, el receptor rechaza la recepción'
);

select throws_ok(
  $$select public.confirm_reception((select id from t_lot), 2, 'bolsas', 'estimada')$$,
  '23514',
  null,
  'y después ya no se puede confirmar la recepción'
);

select throws_ok(
  $$select public.confirm_valorization((select id from t_lot))$$,
  '23514',
  null,
  'ni aprovechar un lote rechazado'
);

select * from finish();
rollback;
