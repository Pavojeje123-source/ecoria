# ECORIA — De residuo a recurso

Proyecto en desarrollo para el **Hackathon 2026 (Bolivia)**.
Primer escenario: **Mercado Campesino, Tarija**.

> **Estado honesto del proyecto.** Hoy existen una página pública y un
> prototipo de trazabilidad que funciona solo en el navegador, más el modelo de
> datos y las políticas de seguridad preparados como migraciones SQL **sin
> aplicar**. No hay usuarios reales, no hay base de datos en funcionamiento y
> **no hay ninguna funcionalidad de inteligencia artificial implementada**.
> La viabilidad de la propuesta todavía no está demostrada.

---

## El problema

Del reto oficial del Hackathon:

> **Los residuos orgánicos se mezclan con los residuos secos y se pierden como
> recurso.**

En el Mercado Campesino de Tarija, la venta y manipulación de frutas y verduras
genera residuos orgánicos a lo largo de toda la jornada. Cuando terminan en la
misma bolsa que plásticos y papeles, distinguir lo aprovechable deja de ser
sencillo y se pierde la oportunidad de darles un destino útil.

**Lo que todavía no sabemos.** Hemos conversado con una comerciante del
mercado, que describió cómo muchos residuos se dejan mezclados esperando al
camión recolector. Es un primer indicio, no una conclusión. Seguimos sin saber
si el obstáculo es la falta de recipientes, de tiempo, de espacio, o la
ausencia de un destino real para lo separado. El guion con el que estamos
investigando está en [`docs/validacion-pasaporte.md`](docs/validacion-pasaporte.md).

## Usuarios objetivo

| Rol | Qué necesita | Rol en el sistema |
| --- | --- | --- |
| **Comerciantes** | Alternativas prácticas que quepan en su jornada | `merchant` |
| **Personal de limpieza y recolección** | Que lo separado no vuelva a mezclarse | `collector` |
| **Administradores del mercado** | Entender cómo se gestionan los residuos | `admin` |
| **Posibles receptores** | Material en condiciones aprovechables | `receiver` |

Ninguno de estos perfiles usa ECORIA todavía.

## La propuesta diferenciadora

ECORIA no quiere ser una aplicación que indica dónde botar la basura. Lo que
explora es una **trazabilidad verificable**: poder distinguir un residuo que
alguien anotó de uno que realmente llegó a un destino de aprovechamiento.

**Un residuo recogido no es un residuo aprovechado.** Son dos cosas distintas y
casi siempre se cuentan como si fueran la misma. De ahí salen tres invariantes
que atraviesan todo el código:

1. **`registrado` ≠ `confirmado`.** Lo que alguien declara sobre su propia
   acción no es lo que una contraparte verifica.
2. **El aprovechamiento exige confirmación explícita del receptor y un destino
   registrado.** Guardar un destino no avanza la etapa.
3. **Las cantidades solo se suman dentro del mismo par unidad + procedencia.**
   Nunca kilos con bolsas, nunca estimaciones con pesajes. Las etapas se
   cuentan en lotes, no en cantidades, y no se acumulan entre sí.

---

## Arquitectura

```
Navegador
   │
   ├── /            Portada pública            (estática, Server Components)
   ├── /demo        Prototipo interactivo      (estado en memoria, sin backend)
   ├── /acceso      Inicio de sesión           (Supabase Auth, SSR)
   └── /panel/*     Espacio autenticado        (lectura y escritura reales)
          │
          ▼
   Supabase Auth ──► perfiles (rol) ──► políticas RLS
          │
          ▼
   PostgreSQL: profiles · waste_lots · lot_events · lot_assignments
          │
          └── Las transiciones solo ocurren mediante funciones SQL
              transaccionales. El cliente no escribe estados.
```

**Dos mundos deliberadamente separados.** `/demo` no toca Supabase y seguirá
funcionando sin credenciales; `/panel` no muestra nunca datos de demostración.
Cada uno tiene una identificación visual distinta: la demostración lleva una
banda ámbar permanente, el panel real una banda verde con el rol de la sesión.

**Dónde viven las reglas.** `src/lib/demo/rules.ts` las define para el
prototipo, en el navegador, donde son experiencia de usuario y no
autorización. Las mismas reglas se reimponen en PostgreSQL mediante
restricciones, disparadores y funciones transaccionales, de modo que una
petición manipulada desde el navegador se rechace igual.

### Rutas

| Ruta | Acceso | Qué es |
| --- | --- | --- |
| `/` | Pública | Problema, propuesta, personas, caso piloto |
| `/demo` | Pública | Prototipo con datos ficticios, sin backend |
| `/proyecto` | Pública | Competencia, viabilidad, impacto y postura sobre IA |
| `/acceso` | Pública | Inicio de sesión por correo y contraseña |
| `/panel` | Autenticada | Resumen de lo que permite el rol de la sesión |
| `/panel/lotes` | Autenticada | Lotes visibles para ese usuario. **Diseñada, no construida** |
| `/panel/lotes/[id]` | Autenticada | Pasaporte individual y acciones permitidas. **Diseñada, no construida** |

`/acceso` y `/panel` responden: el inicio de sesión funciona contra Supabase
Auth y `/panel` rechaza a quien no tiene sesión, comprobado con `curl` sobre
un servidor de producción. Lo que **no** se ha podido comprobar es entrar:
no existe ninguna cuenta, porque las migraciones no están aplicadas y crear
una habría significado inventarse credenciales.

Las dos rutas de lotes existen solo como diseño en este documento y en
[`docs/database.md`](docs/database.md).

No habrá registro público: las cuentas se crearán por invitación
administrativa, y un usuario no podrá elegir ni cambiar su propio rol. Eso ya
está impuesto en las migraciones —`enable_signup = false` en
[`supabase/config.toml`](supabase/config.toml), y el rol protegido por grant
de columna, política y disparador— aunque todavía no haya interfaz.

## Tecnologías

| Capa | Elección | Por qué |
| --- | --- | --- |
| Framework | Next.js 16.5 (App Router, Cache Components) | Server Components por defecto, menos JavaScript en el cliente |
| UI | React 19.3, Tailwind CSS v4 | Tokens de diseño en CSS, sin configuración JS |
| Datos y auth | Supabase (PostgreSQL + Auth) | RLS en la base: la autorización no depende de la interfaz |
| Lenguaje | TypeScript en modo estricto | — |
| Pruebas | Vitest | Resuelve el alias `@/*` y ejecuta TypeScript sin paso de compilación |
| Despliegue | Vercel | — |

**Dependencias de producción: 5.** No hay biblioteca de iconos, de animación,
de formularios ni de estado. Los iconos, el logotipo y las ilustraciones son
SVG escritos a mano.

---

## Instalación

Requisitos: **Node.js 22 o superior** y npm. Para la base de datos en local,
además, Docker.

```bash
git clone https://github.com/Pavojeje123-source/ecoria.git
cd ecoria
npm install
cp .env.example .env.local   # y rellenar los valores
```

### Variables de entorno

Copiar [`.env.example`](.env.example) como `.env.local`. Ninguna lleva valores
en el repositorio.

| Variable | Necesaria para | Ámbito |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `/panel`, `/acceso` | Pública |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `/panel`, `/acceso` | Pública |
| `NEXT_PUBLIC_SITE_URL` | Metadatos, sitemap | Pública, opcional |

`/` y `/demo` funcionan sin ninguna variable configurada.

**`SUPABASE_SERVICE_ROLE_KEY` no se usa en esta aplicación** y no debe añadirse
a `.env.local`. Las operaciones administrativas que la necesiten deben ocurrir
fuera del navegador.

## Ejecución

```bash
npm run dev      # desarrollo en http://localhost:3000
npm run build    # build de producción
npm run start    # servir el build
npm run lint     # ESLint
npm run typecheck   # tsc --noEmit
npm test         # pruebas automatizadas del dominio
```

### Base de datos

Las migraciones están en [`supabase/migrations/`](supabase/migrations/) y
**no se han aplicado a ningún proyecto**. Para aplicarlas en local:

```bash
npx supabase start          # requiere Docker
npx supabase db reset       # aplica las migraciones y las semillas
npx supabase test db        # ejecuta las pruebas pgTAP de RLS
```

Para aplicarlas a un proyecto remoto hace falta una decisión del equipo; ver
[`docs/database.md`](docs/database.md).

---

## Pruebas

```bash
npm test              # dominio: reglas de transición, cantidades, permisos
npx supabase test db  # políticas RLS en PostgreSQL (requiere Docker)
```

| Suite | Dónde | Pruebas | Estado |
| --- | --- | --- | --- |
| Reglas de transición | `tests/rules.test.ts` | 29 | Ejecutada, pasa |
| Cantidades y unidades | `tests/balance.test.ts` | 18 | Ejecutada, pasa |
| Ciclo de vida del lote | `tests/reducer.test.ts` | 28 | Ejecutada, pasa |
| Autorización por rol | `tests/permissions.test.ts` | 32 | Ejecutada, pasa |
| Políticas RLS (pgTAP) | `supabase/tests/` | 61 | **Escritas, sin ejecutar** |

Las 107 pruebas se ejecutan y pasan. Cubren las reglas de transición, las
cantidades, el ciclo de vida del lote, la autorización por rol y la validación
del destino de redirección tras iniciar sesión.

Las de autorización prueban el **espejo en el cliente**
(`src/lib/auth/permissions.ts`), no la base de datos. Ese espejo existe para no
ofrecer botones que vayan a fallar; lo que de verdad autoriza son las políticas
RLS. La prueba sirve igualmente: deja por escrito qué debe conceder y negar
cada rol, y es la tabla de casos sobre la que están escritas las 61
aserciones pgTAP de `supabase/tests/`, que son las que sí probarían la
autorización de verdad.

Lo que **no** está probado es la autorización en la base de datos. Las
migraciones de `supabase/migrations/` están escritas y se analizan sin error
con el analizador sintáctico de PostgreSQL, pero no se han aplicado a ningún
proyecto: el entorno de desarrollo usado no tiene Docker, ni la CLI de
Supabase, ni `psql`. Que una política conceda y niegue lo que dice
[`docs/database.md`](docs/database.md) es, por ahora, una afirmación sin
evidencia.

## Diferencia entre la demostración y el sistema real

| | `/demo` | `/panel` |
| --- | --- | --- |
| Datos | Ficticios, rotulados | Reales del usuario autenticado |
| Persistencia | Ninguna: recargar reinicia | PostgreSQL |
| Identidad | Pestañas de rol, sin sesión | Supabase Auth |
| Autorización | Ninguna: es una maqueta | RLS + funciones transaccionales |
| Dónde se aplican las reglas | Navegador | Navegador **y** base de datos |
| Señal visual | Banda ámbar permanente | Banda verde con el rol |

Nunca se mezclan. Un lote de demostración no puede llegar a la base de datos y
un lote real no aparece en `/demo`.

## Uso de inteligencia artificial

**ECORIA no tiene ninguna funcionalidad de IA implementada.** Ni modelos, ni
llamadas a proveedores, ni clasificación automática.

Lo que sí existe es un plan de evaluación en
[`docs/ai-evaluation-plan.md`](docs/ai-evaluation-plan.md) para un asistente de
clasificación de material orgánico, con su alternativa sin IA, casos de prueba
etiquetados por personas, métricas y supervisión humana obligatoria. No se
implementará hasta que el equipo valide el caso de uso y autorice un proveedor.

Sobre las **herramientas de IA usadas para construir el proyecto** (ChatGPT y
Claude Code), la declaración completa está en
[`docs/ai-usage.md`](docs/ai-usage.md).

## Documentación

| Documento | Contenido |
| --- | --- |
| [`CLAUDE.md`](CLAUDE.md) | Guía de arquitectura para asistentes de código |
| [`SECURITY.md`](SECURITY.md) | Contrato de seguridad y tareas pendientes |
| [`docs/database.md`](docs/database.md) | Modelo de datos, relaciones y permisos por rol |
| [`docs/decisiones-producto.md`](docs/decisiones-producto.md) | Decisiones del equipo ya tomadas, y las que faltan por recuperar |
| [`docs/validacion-pasaporte.md`](docs/validacion-pasaporte.md) | Guion de campo para el Mercado Campesino |
| [`docs/ai-usage.md`](docs/ai-usage.md) | Declaración de uso de herramientas de IA |
| [`docs/ai-evaluation-plan.md`](docs/ai-evaluation-plan.md) | Plan de evaluación de la funcionalidad de IA propuesta |
| [`docs/rubric-readiness.md`](docs/rubric-readiness.md) | Estado frente a los criterios oficiales |

## Estado actual

**Funciona y está verificado**

- Portada pública e identidad visual propia.
- Prototipo `/demo` completo, sin backend.
- Reglas de integridad con pruebas automatizadas que se ejecutan.
- Cabeceras de seguridad comprobadas con `curl -I` sobre las rutas.

**Escrito pero sin ejecutar**

- Cuatro migraciones SQL: esquema, RLS, funciones de transición y vistas
  derivadas. Analizadas sintácticamente, nunca aplicadas.
- 61 aserciones pgTAP sobre las políticas RLS, el ciclo de vida y la
  inmutabilidad del historial. Requieren Docker para ejecutarse.

**Construido y verificado en lo que se puede verificar sin base de datos**

- Portada con el testimonio de Doña Fani y la referencia de volumen de EMAT,
  cada dato con su procedencia marcada en pantalla.
- `/proyecto`: competencia, viabilidad, impacto medible y postura sobre IA.
- Navegación: 66 enlaces internos comprobados, todos resuelven.

- Inicio de sesión, cierre de sesión y renovación de la sesión en `proxy.ts`.
- Protección de `/panel/*`: comprobado que `/panel`, `/panel/lotes` y
  `/panel/lotes/[id]` responden 307 hacia `/acceso` sin sesión.
- Validación del destino de redirección: comprobado que
  `/acceso?next=https://otro-sitio` acaba apuntando a `/panel`.

**No existe todavía**

- Persistencia del ciclo de vida de un lote: `/panel/lotes` y
  `/panel/lotes/[id]` no están construidas.
- Una sola cuenta de usuario. Sin cuentas, iniciar sesión de verdad no se ha
  probado nunca.

**No existe**

- Cualquier funcionalidad de IA.
- Cuentas de usuario reales.
- Receptores acordados: no sabemos aún si existen en Tarija.

---

Licencia y autoría pendientes de definir por el equipo.
