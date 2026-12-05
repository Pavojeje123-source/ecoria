# Pruebas pgTAP de las políticas RLS

**Estas pruebas nunca se han ejecutado.** El entorno donde se escribieron no
tiene Docker, ni la CLI de Supabase, ni `psql`. Están versionadas porque el
valor de una prueba escrita antes de poder correrla es que fija por escrito lo
que el esquema debe hacer; pero su resultado es desconocido, y es perfectamente
posible que alguna falle por un error de las propias pruebas.

Para ejecutarlas:

```bash
npx supabase start       # requiere Docker
npx supabase test db
```

## Por qué estas pruebas y no otras

Las pruebas de `tests/` (Vitest) comprueban el espejo de las reglas en
TypeScript, que vive en el navegador. Ahí las reglas son experiencia de
usuario: cualquiera puede enviar la petición que quiera sin pasar por ese
código.

Estas comprueban lo otro: que **la base** niegue lo que debe negar. Es la
única capa que de verdad autoriza, así que es la única cuya prueba demuestra
algo sobre la seguridad del sistema.

Cada archivo es autónomo: crea sus usuarios, define su propio ayudante de
suplantación y termina en `rollback`. La duplicación del ayudante es
deliberada —`supabase test db` ejecuta cada archivo en su propia transacción,
así que nada creado en uno sobrevive al siguiente.

## Cómo se suplanta a un usuario

`auth.uid()` lee la reclamación `sub` del JWT de la petición, que en una
sesión de PostgreSQL es el parámetro `request.jwt.claims`. Fijarlo con
`set_config(..., true)` lo deja activo solo hasta el final de la transacción.

Además hay que cambiar de rol a `authenticated`: las políticas están escritas
`to authenticated`, y `postgres` es propietario de las tablas, por lo que
**ignora RLS por completo**. Una prueba que se olvide de cambiar de rol pasa
siempre y no comprueba nada. Es el error más fácil de cometer aquí.

| Archivo | Qué comprueba |
| --- | --- |
| `01_rls_visibility.sql` | Quién ve qué filas, y que el anónimo no ve nada |
| `02_lifecycle_rules.sql` | La máquina de estados y quién puede confirmar qué |
| `03_immutability.sql` | Historial inmutable y el rol no autoasignable |

## Sobre los usuarios de prueba

Las filas que estas pruebas insertan en `auth.users` **no son cuentas**. No
tienen contraseña: la suplantación se hace fijando la reclamación `sub` del
JWT, que es lo que lee `auth.uid()`. Los correos usan el dominio `.test`,
reservado por el RFC 2606 justamente para esto, y toda la transacción termina
en `rollback`, así que no queda nada.

Dicho de otro modo: aquí no hay ninguna credencial inventada ni ninguna cuenta
real, y estas pruebas no deben ejecutarse nunca contra una base con datos de
personas.
