-- ECORIA — Visibilidad bajo RLS: quién ve qué filas.
--
-- NUNCA EJECUTADA. Ver 00_README.md.

begin;
select plan(19);

-- ---------------------------------------------------------------------------
-- Ayudante de suplantación
-- ---------------------------------------------------------------------------

-- Fija la reclamación `sub` que lee auth.uid() y cambia a `authenticated`.
-- El cambio de rol es imprescindible: `postgres` es propietario de las tablas
-- e ignora RLS, así que una prueba que lo olvide pasa siempre sin comprobar
-- nada.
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

create or replace function pg_temp.act_as_anon()
returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '', true);
  perform set_config('role', 'anon', true);
end;
$$;

create or replace function pg_temp.act_as_owner()
returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '', true);
  perform set_config('role', 'postgres', true);
end;
$$;

-- ---------------------------------------------------------------------------
-- Datos de prueba
-- ---------------------------------------------------------------------------

-- Insertar en auth.users dispara ecoria.handle_new_user(), que crea el perfil
-- con rol 'merchant'. Después se ajusta el rol directamente: aquí somos
-- propietarios, y ecoria.guard_profile_role() permite el cambio cuando
-- auth.uid() es nulo, que es exactamente el caso de una migración o una
-- semilla.
insert into auth.users (id, email, raw_user_meta_data)
values
  ('11111111-1111-1111-1111-111111111111', 'puesto-a@ejemplo.test', '{"display_name":"Puesto A"}'),
  ('22222222-2222-2222-2222-222222222222', 'puesto-b@ejemplo.test', '{"display_name":"Puesto B"}'),
  ('33333333-3333-3333-3333-333333333333', 'recoleccion@ejemplo.test', '{"display_name":"Recolección"}'),
  ('44444444-4444-4444-4444-444444444444', 'receptor@ejemplo.test', '{"display_name":"Receptor"}'),
  ('55555555-5555-5555-5555-555555555555', 'otro-receptor@ejemplo.test', '{"display_name":"Otro receptor"}'),
  ('99999999-9999-9999-9999-999999999999', 'admin@ejemplo.test', '{"display_name":"Administración"}');

update public.profiles set role = 'collector' where id = '33333333-3333-3333-3333-333333333333';
update public.profiles set role = 'receiver'  where id = '44444444-4444-4444-4444-444444444444';
update public.profiles set role = 'receiver'  where id = '55555555-5555-5555-5555-555555555555';
update public.profiles set role = 'admin'     where id = '99999999-9999-9999-9999-999999999999';

-- El perfil se crea solo: si esto falla, el disparador no está puesto.
select is(
  (select count(*)::int from public.profiles),
  6,
  'ecoria.handle_new_user() crea un perfil por cada usuario de auth.users'
);

-- Y lo crea con el rol mínimo, ignorando lo que diga raw_user_meta_data.
insert into auth.users (id, email, raw_user_meta_data)
values (
  '88888888-8888-8888-8888-888888888888',
  'listo@ejemplo.test',
  '{"display_name":"Listillo","role":"admin"}'
);

select is(
  (select role::text from public.profiles where id = '88888888-8888-8888-8888-888888888888'),
  'merchant',
  'un rol puesto en raw_user_meta_data se ignora: el alta nunca concede admin'
);

-- Un lote del puesto A, con recolección y receptor asignados.
select pg_temp.act_as('11111111-1111-1111-1111-111111111111');
select public.declare_lot('verduras', 12.5, 'kg', 'estimada', 'cajón de la mañana');

-- Las asignaciones las hace administración.
select pg_temp.act_as('99999999-9999-9999-9999-999999999999');
select public.assign_lot_participant(
  (select id from public.waste_lots order by created_at limit 1),
  '33333333-3333-3333-3333-333333333333',
  'collector'
);
select public.assign_lot_participant(
  (select id from public.waste_lots order by created_at limit 1),
  '44444444-4444-4444-4444-444444444444',
  'receiver'
);

-- Un lote del puesto B, sin nadie asignado.
select pg_temp.act_as('22222222-2222-2222-2222-222222222222');
select public.declare_lot('frutas', 3, 'bolsas', 'estimada', null);

-- ---------------------------------------------------------------------------
-- Lo que ve cada rol
-- ---------------------------------------------------------------------------

select pg_temp.act_as('11111111-1111-1111-1111-111111111111');

select is(
  (select count(*)::int from public.waste_lots),
  1,
  'un puesto ve solo el lote que declaró, no el del puesto vecino'
);

select is(
  (select count(*)::int from public.lot_events),
  1,
  'y solo los eventos de su propio lote'
);

select pg_temp.act_as('22222222-2222-2222-2222-222222222222');

select is(
  (select count(*)::int from public.waste_lots),
  1,
  'el otro puesto ve exactamente el suyo'
);

select is(
  (select created_by::text from public.waste_lots limit 1),
  '22222222-2222-2222-2222-222222222222',
  'y el que ve es el suyo, no el del vecino'
);

select pg_temp.act_as('33333333-3333-3333-3333-333333333333');

select is(
  (select count(*)::int from public.waste_lots),
  1,
  'la recolección asignada ve el lote asignado'
);

select pg_temp.act_as('55555555-5555-5555-5555-555555555555');

select is(
  (select count(*)::int from public.waste_lots),
  0,
  'un receptor SIN asignación no ve ningún lote, aunque tenga el rol receptor'
);

select is(
  (select count(*)::int from public.lot_events),
  0,
  'ni ningún evento'
);

select is(
  (select count(*)::int from public.lot_state),
  0,
  'la vista lot_state tampoco le muestra nada: security_invoker respeta RLS'
);

select pg_temp.act_as('99999999-9999-9999-9999-999999999999');

select is(
  (select count(*)::int from public.waste_lots),
  2,
  'administración ve los dos lotes'
);

-- ---------------------------------------------------------------------------
-- El anónimo
-- ---------------------------------------------------------------------------

select pg_temp.act_as_anon();

select throws_ok(
  'select count(*) from public.waste_lots',
  '42501',
  null,
  'anon no tiene ni el grant de SELECT sobre waste_lots'
);

select throws_ok(
  'select count(*) from public.lot_events',
  '42501',
  null,
  'anon no tiene el grant sobre lot_events'
);

select throws_ok(
  'select count(*) from public.profiles',
  '42501',
  null,
  'anon no tiene el grant sobre profiles'
);

select throws_ok(
  'select count(*) from public.lot_assignments',
  '42501',
  null,
  'anon no tiene el grant sobre lot_assignments'
);

-- ---------------------------------------------------------------------------
-- Escritura directa: nadie
-- ---------------------------------------------------------------------------

select pg_temp.act_as('11111111-1111-1111-1111-111111111111');

select throws_ok(
  $$insert into public.waste_lots (code, created_by, waste_type, declared_value, declared_unit, declared_measurement)
    values ('ECO-2026-999999', '11111111-1111-1111-1111-111111111111', 'mixto', 1, 'kg', 'pesada')$$,
  '42501',
  null,
  'ni el propio puesto puede insertar un lote directamente: solo public.declare_lot()'
);

select throws_ok(
  $$insert into public.lot_events (lot_id, event_type, actor_id)
    select id, 'valorization_confirmed', '11111111-1111-1111-1111-111111111111'
    from public.waste_lots limit 1$$,
  '42501',
  null,
  'nadie puede escribir un evento a mano: no hay grant de INSERT sobre lot_events'
);

-- La escalada más obvia: asignarse a uno mismo como receptor de su lote.
select throws_ok(
  $$insert into public.lot_assignments (lot_id, profile_id, assigned_role, assigned_by)
    select id, '11111111-1111-1111-1111-111111111111', 'receiver', '11111111-1111-1111-1111-111111111111'
    from public.waste_lots limit 1$$,
  '42501',
  null,
  'un puesto no puede asignarse a sí mismo como receptor de su propio lote'
);

-- Y a través de la función, que es la vía legítima, tampoco: no es admin.
select throws_ok(
  $$select public.assign_lot_participant(
      (select id from public.waste_lots limit 1),
      '11111111-1111-1111-1111-111111111111',
      'receiver')$$,
  '42501',
  null,
  'tampoco mediante assign_lot_participant(): esa función exige rol admin'
);

select * from finish();
rollback;
