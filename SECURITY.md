# Seguridad — ECORIA

Reglas de seguridad del proyecto y tareas pendientes antes de una puesta en
producción. Este documento describe lo que **está implementado** y lo que
**falta**; no afirma que la aplicación sea segura ni que cumpla ninguna
certificación. No se ha realizado ninguna auditoría externa.

Referencias: OWASP ASVS, documentación de seguridad de Next.js
(`node_modules/next/dist/docs/app/guides/content-security-policy.md`,
`data-security.md`, `authentication.md`) y las guías de Supabase.

---

## 1. Credenciales y variables de entorno

**Reglas**

- Ningún secreto en el código. Nunca contraseñas, tokens ni claves privadas
  escritas en archivos fuente.
- `.env*` está ignorado por git, con una única excepción explícita:
  `.env.example`, que contiene solo nombres de variables y ningún valor.
- Solo puede llevar prefijo `NEXT_PUBLIC_` lo que pueda ser público: ese
  prefijo incrusta el valor en el JavaScript que recibe el navegador.
- `SUPABASE_SERVICE_ROLE_KEY` y cualquier clave secreta se configuran
  únicamente como variable de entorno del servidor (por ejemplo en Vercel).
  Nunca con prefijo `NEXT_PUBLIC_`, nunca en un archivo versionado, nunca
  importada desde un módulo que pueda alcanzar el cliente.
- No imprimir valores de variables de entorno en terminal, logs ni respuestas.
  `src/lib/supabase/env.ts` lanza un error que nombra las variables que faltan,
  sin revelar su contenido.

**Estado actual**

| Variable | Ámbito | Presente |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Pública | Sí, en `.env.local` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Pública | Sí, en `.env.local` |
| `NEXT_PUBLIC_SITE_URL` | Pública, opcional | No (se deduce en Vercel) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secreta** | No existe, y así debe seguir hasta que haya una necesidad real en servidor |

---

## 2. Supabase y base de datos

**No se ha ejecutado ninguna migración.** Ni contra un proyecto local ni
contra el remoto. Existen cuatro migraciones **escritas y versionadas** en
`supabase/migrations/`, y el modelo está documentado en
[`docs/database.md`](docs/database.md), pero en el proyecto Supabase real
sigue sin haber ninguna tabla. Los clientes de `src/lib/supabase/` continúan
sin consumidores.

El entorno de desarrollo usado no tiene Docker, ni la CLI de Supabase, ni
`psql`, así que **las políticas RLS no se han probado**. Lo único comprobado
es que las migraciones se analizan sin error con el analizador sintáctico de
PostgreSQL y que las 21 funciones cumplen las reglas estructurales de la
sección siguiente. Eso descarta errores de sintaxis; no demuestra que la
autorización funcione.

Las pruebas que sí lo demostrarían están escritas: **61 aserciones pgTAP** en
`supabase/tests/`, repartidas en visibilidad bajo RLS, máquina de estados e
inmutabilidad del historial. Tampoco se han ejecutado, por la misma razón, y es
posible que alguna falle por un error de las pruebas y no del esquema. Se
ejecutan con `npx supabase test db`.

**Lo que las migraciones ya imponen, cuando se apliquen**

- RLS habilitado en las cuatro tablas en la misma migración que las crea, y
  antes del primer registro.
- Políticas por operación y por rol, evaluadas contra `auth.uid()`. Ninguna
  usa `using (true)` ni `with check (true)`.
- **Cero grants de escritura para `authenticated`** sobre `waste_lots`,
  `lot_events` y `lot_assignments`. La ausencia de política es denegación.
- `anon` sin un solo grant ni política sobre ninguna tabla.
- El historial es *append-only*: sin grants de `UPDATE`/`DELETE` y con un
  disparador que los rechaza aunque alguien concediera el grant por error.
- El rol de un usuario está protegido por tres capas que no comparten código:
  grant a nivel de columna, política RLS y disparador. El rol **nunca** se lee
  de `raw_user_meta_data`, que es escribible desde el cliente.

**Sobre las funciones `SECURITY DEFINER`**

Hay 20, y son la única vía de escritura. Es una decisión, no una comodidad: el
cliente no tiene permiso de `INSERT`, así que la superficie de escritura es
estrecha y auditable en lugar de `INSERT` libre con políticas. Todas, sin
excepción:

- llevan `set search_path = ''` y cualifican cada nombre con su esquema;
- resuelven el actor desde `auth.uid()` y **nunca lo aceptan como argumento**;
- no construyen SQL dinámico;
- tienen `EXECUTE` revocado de `PUBLIC` y de `anon`, concedido solo a
  `authenticated`;
- devuelven un identificador, no datos de otras personas.

Los predicados que evalúan las políticas viven en el esquema `ecoria`, que
**no está expuesto a la API** (`config.toml` declara `schemas = ["public"]`),
de modo que no son invocables por REST.

**Reglas para cuando existan datos**

- Toda tabla con datos privados o controlados por usuarios debe tener **Row
  Level Security habilitado** antes de recibir el primer registro.
- Políticas con mínimo privilegio y por operación (`select`, `insert`,
  `update`, `delete`). Prohibido `USING (true)` o `WITH CHECK (true)` sobre
  datos privados para "desbloquear" un error de acceso.
- Un comerciante solo puede leer y modificar sus propios registros. La
  comprobación va en la política, comparando contra `auth.uid()`.
- Las operaciones administrativas se autorizan en el servidor y se verifican
  junto al acceso a los datos.
- `service_role` ignora RLS por diseño: jamás en el navegador, jamás en un
  Client Component.
- Ocultar un botón en la interfaz no es una medida de seguridad.

---

## 3. Next.js y servidor

**Implementado**

- Separación cliente/servidor explícita. La portada se renderiza en el
  servidor; el único Client Component de la portada es
  `src/components/layout/SiteHeader.tsx` (menú móvil y sección activa), y no
  recibe ningún dato sensible.
- En `/demo`, `DemoIntro` y `ValidationQuestions` siguen siendo Server
  Components a pesar de estar dentro del proveedor de estado: se pasan como
  hijos de un Client Component, así que su código no viaja al navegador.
- Dos fábricas de clientes Supabase separadas por entorno
  (`src/lib/supabase/client.ts` y `server.ts`), para que la primera
  funcionalidad con datos no mezcle ámbitos.
- `poweredByHeader: false`: no se anuncia el framework en las respuestas.
- Cero usos de `dangerouslySetInnerHTML` en todo `src/`.

**Autenticación y protección de rutas**

- La identidad se verifica con `supabase.auth.getUser()`, nunca con
  `getSession()`: la primera valida el token contra Supabase, la segunda se
  limita a leer la cookie que envía el navegador.
- El rol se lee de `public.profiles`, **nunca de `raw_user_meta_data`** ni del
  token. Los metadatos del usuario son escribibles desde el cliente.
- `getSessionProfile()` no devuelve nunca un rol por omisión: si el rol no se
  puede leer, no hay sesión utilizable. Suponer el rol más bajo sería adivinar
  un permiso.
- La comprobación que cuenta está en `src/app/panel/layout.tsx`, junto al
  acceso a los datos. `src/proxy.ts` redirige antes por comodidad y para
  renovar los tokens, pero **no autoriza**: no lee roles, y si su redirección
  desapareciera no debería abrirse ningún dato. Verificado con `curl` que
  `/panel`, `/panel/lotes` y `/panel/lotes/[id]` responden 307 hacia
  `/acceso` sin sesión. La independencia del layout respecto al proxy está
  comprobada por lectura del código, no de extremo a extremo.
- El destino de la redirección posterior al acceso se normaliza con
  `safeNextPath()`, que solo acepta rutas internas bajo `/panel`. Rechaza
  también `//host` y `/\host`, que empiezan por `/` y pasarían una
  comprobación ingenua. Verificado de extremo a extremo y cubierto por
  `tests/permissions.test.ts`.
- Un solo mensaje para todo fallo de credenciales: no se distingue «ese correo
  no existe» de «la contraseña no es esa», para que la pantalla no sirva de
  comprobador de qué cuentas existen. El error de Supabase nunca se devuelve;
  solo se traduce el 429 de límite de frecuencia, porque decir «contraseña
  incorrecta» ahí sería engañoso.
- Sin registro público: `enable_signup = false` en `supabase/config.toml`, y
  ninguna interfaz permite elegir rol.
- La clave publicable **no aparece en ningún bundle del navegador ni en el HTML
  servido** (0 coincidencias en `.next/static/` y en `/`, `/demo` y
  `/acceso`), porque hasta ahora solo se usa el cliente de servidor.

**Reglas para funcionalidades futuras**

- Toda Server Action y Route Handler valida sus entradas con un esquema antes
  de usarlas, y comprueba autenticación y autorización.
- La identidad se verifica en el servidor con `supabase.auth.getUser()`.
  `getSession()` no revalida el token.
- No confiar únicamente en `proxy.ts` (el antiguo `middleware.ts`), en
  redirecciones o en el enrutado para proteger operaciones sensibles: esas
  capas mejoran la experiencia, no autorizan.
- Centralizar las comprobaciones de permisos junto al acceso a los datos.
- No devolver errores internos, mensajes de la base ni trazas al usuario.
- Nunca interpolar entrada del usuario en SQL. Usar el cliente de Supabase o
  consultas parametrizadas.

---

## 4. Cabeceras HTTP

Definidas en `next.config.ts` mediante `headers()`, aplicadas a todas las
rutas (`/:path*`) y verificadas con `curl -I` sobre `/` y `/demo`:

| Cabecera | Valor | Nota |
| --- | --- | --- |
| `Content-Security-Policy` | Ver más abajo | Sin nonce todavía |
| `X-Content-Type-Options` | `nosniff` | |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | |
| `X-Frame-Options` | `DENY` | Respaldo de `frame-ancestors` |
| `Permissions-Policy` | Cámara, micrófono, geolocalización, pagos, USB y sensores denegados | Ninguna es necesaria hoy |
| `Cross-Origin-Opener-Policy` | `same-origin` | |
| `X-DNS-Prefetch-Control` | `off` | |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | **Solo en producción**; en local se sirve por HTTP |

**CSP actual**

```
default-src 'self';
script-src 'self' 'unsafe-inline' ('unsafe-eval' solo en desarrollo);
style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:;
font-src 'self';
connect-src 'self' <origen de Supabase> wss://<origen de Supabase>;
object-src 'none'; base-uri 'self'; form-action 'self';
frame-ancestors 'none'; frame-src 'none';
worker-src 'self' blob:; manifest-src 'self';
upgrade-insecure-requests (solo en producción)
```

**Limitación conocida y declarada:** `script-src` y `style-src` incluyen
`'unsafe-inline'`. Next.js inyecta scripts y estilos en línea, y la alternativa
—una CSP con nonce— **exige renderizado dinámico en cada visita**, porque el
nonce se genera por petición y una página prerenderizada no puede incluirlo.
Mientras las dos rutas sean estáticas, esa es la política más estricta que no
rompe la aplicación.

**Nota sobre `connect-src`:** incluye el origen del proyecto Supabase aunque
todavía ninguna página haga peticiones a la API. Es una variable
`NEXT_PUBLIC_*`, pública por diseño, y está ahí para que la primera
funcionalidad con datos no falle con un error de CSP difícil de diagnosticar.
Si se prefiere no publicarla en una cabecera hasta que haga falta, basta con
quitar esas dos entradas de `next.config.ts`.

Protección contra clickjacking: cubierta por `frame-ancestors 'none'` y
`X-Frame-Options: DENY`. HTTPS lo provee la plataforma de despliegue.

---

## 5. Dependencias

- `npm audit`: **0 vulnerabilidades** (producción y desarrollo).
- **No se ha añadido ninguna dependencia** en ninguna de las dos etapas del
  proyecto. Los iconos, el logotipo y todas las ilustraciones son SVG propios.
- No se ha actualizado ninguna versión: Next.js 16.5.0 y React 19.3.1 son
  compatibles entre sí y no hay una necesidad concreta de seguridad.
- Revisar `npm audit` antes de cada despliegue. No ejecutar actualizaciones
  masivas automáticas.

---

## 6. Prototipo Pasaporte ECORIA (`/demo`)

El prototipo es **exclusivamente de frontend**. Esto no es una limitación
temporal que haya que disimular: es lo que hace que hoy no tenga superficie de
ataque.

**Qué hace y qué no**

- Todo el estado vive en memoria, en un `useReducer`. No se escribe en
  Supabase, ni en `localStorage`, ni en cookies. Recargar la página reinicia la
  demostración.
- No hay autenticación ni simulación de inicio de sesión. Los tres papeles
  (comerciante, recolección, receptor) son pestañas de una misma pantalla, no
  sesiones con permisos.
- No se pide ningún dato personal: ni nombre, ni teléfono, ni ubicación. Los
  actores son ficticios y están rotulados como tales en la interfaz.
- No importa ningún módulo de `src/lib/supabase/`. Verificado: cero
  coincidencias de `lib/supabase` en `src/components/demo/` y `src/app/demo/`.
- No carga recursos externos, no usa `eval`, no inyecta HTML y no abre
  conexiones de red. No hizo falta relajar ninguna directiva de la CSP.

### Advertencia para cuando esto deje de ser un prototipo

Las reglas de integridad de la trazabilidad viven hoy en
`src/lib/demo/rules.ts`, **en el cliente**. Para una demostración está bien,
pero conviene ser explícito:

> Una regla que solo existe en el navegador no protege nada. Cualquiera puede
> enviar la petición que quiera.

Al convertir esto en un sistema real, cada una de estas reglas debe volver a
imponerse en el servidor y en la base de datos, no solo en la interfaz:

- **La máquina de estados.** No se puede pasar a `recibido` sin `entregado`, ni
  confirmar `aprovechado` sin recepción confirmada y destino registrado.
  Candidatos: restricciones `CHECK`, disparadores, o funciones
  `SECURITY DEFINER` que sean el único camino para cambiar de etapa.
- **Quién puede confirmar qué.** Un comerciante no puede confirmar la recepción
  de su propio lote, y un receptor no puede alterar lo que el puesto declaró.
  Esto es autorización por papel y va en políticas RLS evaluadas contra
  `auth.uid()`, nunca en el estado de un componente.
- **Inmutabilidad de las cantidades.** La declarada y la recibida son registros
  distintos y, una vez confirmados, no deberían poder editarse. Permitirlo
  destruiría el valor del pasaporte.
- **El histórico es el producto.** Las etapas no se pueden borrar ni reordenar.

Mientras no exista esa capa en el servidor, el prototipo no debe recibir datos
reales de ningún comerciante.

---

## 7. Pendiente antes de producción

Ordenado por prioridad.

1. **Antes de crear la primera tabla:** habilitar RLS y escribir las políticas
   junto a la migración, no después.
2. **Imponer en el servidor la máquina de estados del Pasaporte**, según la
   advertencia de la sección 6, antes de permitir cualquier dato real.
3. **MFA para las cuentas administrativas.** El resto de este punto ya está
   hecho: `proxy.ts` renueva la sesión, la identidad se verifica en servidor y
   la autorización por rol está escrita en la base. Falta el segundo factor
   para `admin`, que es la cuenta capaz de cambiar roles ajenos.
4. **CSP con nonce** cuando existan rutas dinámicas, siguiendo la guía de
   Next.js, para retirar `'unsafe-inline'`.
5. **Validación de entradas** con esquemas en la primera Server Action o Route
   Handler, junto con límites de tamaño y de frecuencia de peticiones.
6. **Protección de formularios públicos** (límite de peticiones y antiabuso)
   antes de publicar cualquier formulario de contacto o registro.
7. **Revisar los advisors de seguridad y rendimiento de Supabase** cuando el
   proyecto tenga esquema.
8. **Registro y monitorización** de errores en producción, sin incluir datos
   personales ni valores de entorno.
9. **Verificar las cabeceras en el despliegue real**, por ejemplo con
   `curl -I`, porque la plataforma puede añadir o sustituir algunas.
10. **Revisión de privacidad antes de recoger datos de comerciantes:** definir
    qué se guarda, por qué, durante cuánto tiempo y quién puede verlo. Un
    registro de lo que genera cada puesto es información sensible para quien
    trabaja ahí.

---

## 8. Cómo reportar un problema

Mientras el proyecto esté en desarrollo para el Hackathon 2026, cualquier
hallazgo de seguridad debe comunicarse directamente al equipo de ECORIA y no
publicarse en un issue abierto.
