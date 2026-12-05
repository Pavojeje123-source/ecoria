-- ECORIA — Permisos y Row Level Security
--
-- Orden deliberado: primero se quita todo, después se concede lo justo. RLS
-- queda habilitado en las cuatro tablas antes de que exista un solo registro.
--
-- Regla que atraviesa este archivo: **la ausencia de política es denegación.**
-- No hay ninguna política de INSERT, UPDATE ni DELETE sobre waste_lots,
-- lot_events ni lot_assignments. Tampoco grants. Toda escritura pasa por las
-- funciones de la migración siguiente.
--
-- Ninguna política usa `using (true)` ni `with check (true)` sobre datos
-- privados.

-- ---------------------------------------------------------------------------
-- Partir de cero
-- ---------------------------------------------------------------------------

-- Supabase concede ALL a anon y authenticated sobre las tablas nuevas de
-- `public` por privilegios por defecto. Se revoca antes de conceder nada.
revoke all on public.profiles from anon, authenticated;
revoke all on public.waste_lots from anon, authenticated;
revoke all on public.lot_events from anon, authenticated;
revoke all on public.lot_assignments from anon, authenticated;
revoke all on sequence public.waste_lot_code_seq from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Predicados de autorización
-- ---------------------------------------------------------------------------
--
-- Viven en `ecoria`, que no está expuesto a la API, y son SECURITY DEFINER por
-- una razón concreta: una política RLS sobre `profiles` que necesite leer
-- `profiles` para saber si quien consulta administra entraría en recursión
-- infinita. Al leer como propietario, la consulta del predicado no vuelve a
-- pasar por RLS y el ciclo se rompe.
--
-- Son STABLE, no escriben nada, no aceptan el actor como argumento y no
-- construyen SQL dinámico. Lo único que pueden devolver es un booleano.

create function ecoria.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.role = 'admin' from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

-- Única definición de «puedo ver este lote». Las políticas de las cuatro
-- tablas la reutilizan, de modo que la visibilidad se audita en un solo sitio
-- en lugar de estar repetida en cada política.
create function ecoria.can_view_lot(p_lot_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.waste_lots l
    where l.id = p_lot_id
      and (
        l.created_by = auth.uid()
        or exists (
          select 1 from public.lot_assignments a
          where a.lot_id = l.id and a.profile_id = auth.uid()
        )
        or ecoria.is_admin()
      )
  );
$$;

comment on function ecoria.can_view_lot(uuid) is
  'Dueño, asignado o administración. Con auth.uid() nulo devuelve false: anónimo no ve nada.';

-- La API no alcanza este esquema, pero las políticas sí evalúan estas
-- funciones con los privilegios de quien consulta, así que necesitan EXECUTE.
-- Solo las dos que aparecen en políticas. Los demás predicados se invocan
-- desde dentro de funciones SECURITY DEFINER, donde el usuario efectivo es el
-- propietario, así que no necesitan grant para `authenticated` y no lo tienen.
grant usage on schema ecoria to authenticated;
revoke execute on function ecoria.is_admin() from public;
revoke execute on function ecoria.can_view_lot(uuid) from public;
grant execute on function ecoria.is_admin() to authenticated;
grant execute on function ecoria.can_view_lot(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- RLS activado
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.waste_lots enable row level security;
alter table public.lot_events enable row level security;
alter table public.lot_assignments enable row level security;

-- Sin FORCE ROW LEVEL SECURITY a propósito: las funciones de transición son
-- SECURITY DEFINER propiedad del dueño de las tablas y necesitan escribir el
-- historial después de haber comprobado la autorización ellas mismas. FORCE
-- las dejaría sin poder insertar y no añadiría ninguna garantía, porque el
-- cliente no tiene grants de escritura por los que entrar.

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

grant select on public.profiles to authenticated;

-- Grant a nivel de columna: `role` no está en la lista. Primera de las tres
-- capas que impiden que alguien se asigne permisos.
grant update (display_name) on public.profiles to authenticated;

create policy profiles_select_self
  on public.profiles for select to authenticated
  using (id = auth.uid());

create policy profiles_select_admin
  on public.profiles for select to authenticated
  using (ecoria.is_admin());

-- Para que el pasaporte pueda decir quién confirmó cada etapa hace falta leer
-- el nombre de la contraparte. Se limita a quienes actuaron en un lote que
-- quien consulta ya puede ver: no abre el directorio de usuarios.
create policy profiles_select_lot_counterparties
  on public.profiles for select to authenticated
  using (
    exists (
      select 1 from public.lot_events e
      where e.actor_id = profiles.id
        and ecoria.can_view_lot(e.lot_id)
    )
  );

create policy profiles_update_self
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Sin política de INSERT: los perfiles los crea ecoria.handle_new_user() al
-- registrarse el usuario en auth.users. Sin política de DELETE: se borran en
-- cascada al borrarse la cuenta.

-- ---------------------------------------------------------------------------
-- waste_lots
-- ---------------------------------------------------------------------------

grant select on public.waste_lots to authenticated;

create policy waste_lots_select_participants
  on public.waste_lots for select to authenticated
  using (ecoria.can_view_lot(id));

-- Sin INSERT: public.declare_lot(). Sin UPDATE ni DELETE: la declaración es
-- inmutable, y además el disparador waste_lots_immutable los rechaza.

-- ---------------------------------------------------------------------------
-- lot_events
-- ---------------------------------------------------------------------------

grant select on public.lot_events to authenticated;

create policy lot_events_select_participants
  on public.lot_events for select to authenticated
  using (ecoria.can_view_lot(lot_id));

-- Sin INSERT: las ocho funciones de transición. Sin UPDATE ni DELETE: el
-- historial no se corrige ni se borra.

-- ---------------------------------------------------------------------------
-- lot_assignments
-- ---------------------------------------------------------------------------

grant select on public.lot_assignments to authenticated;

create policy lot_assignments_select_visible
  on public.lot_assignments for select to authenticated
  using (profile_id = auth.uid() or ecoria.can_view_lot(lot_id));

-- Sin INSERT ni DELETE: public.assign_lot_participant() y
-- public.revoke_lot_participant(), restringidas a administración.

-- ---------------------------------------------------------------------------
-- anon
-- ---------------------------------------------------------------------------

-- Explícito, no por omisión: el rol anónimo no tiene ni un grant ni una
-- política sobre ninguna de las cuatro tablas. `/` y `/demo` no leen datos.
