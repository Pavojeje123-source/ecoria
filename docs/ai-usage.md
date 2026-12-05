# Declaración de uso de herramientas de inteligencia artificial

Proyecto: **ECORIA** · Hackathon 2026, Bolivia

Este documento distingue dos cosas que suelen confundirse:

1. **Herramientas de IA usadas para construir el proyecto** (asistentes de
   programación y de redacción). Es de lo que trata este documento.
2. **Funcionalidad de IA dentro del producto.** **No existe ninguna.** ECORIA
   no incluye modelos, llamadas a proveedores ni clasificación automática. La
   propuesta y su plan de evaluación están en
   [`ai-evaluation-plan.md`](ai-evaluation-plan.md).

> Los campos marcados con **⚠ CONFIRMAR** debe completarlos el equipo. Están
> así porque quien redactó este documento no tiene forma de verificarlos, y
> preferimos un hueco visible a un dato inventado.

---

## 1. Herramientas utilizadas

### ChatGPT (OpenAI)

**Para qué se usó**, según declara el equipo:

- Estructuración del problema a partir del reto oficial del Hackathon.
- Redacción y organización de requisitos funcionales y no funcionales.
- Planificación de las etapas de trabajo y de su alcance.
- Revisión crítica de decisiones de producto y de los textos del proyecto.

**Lo que no hizo:** no escribió código que esté en este repositorio.

⚠ **CONFIRMAR** — versión o modelo concreto utilizado: ______________

### Claude Code (Anthropic)

**Para qué se usó:**

- Auditoría del repositorio: estructura, dependencias, configuración,
  variables de entorno y cabeceras de seguridad.
- Asistencia e implementación de código: componentes de interfaz,
  ilustraciones SVG, modelo de dominio del Pasaporte, esquema SQL, políticas
  RLS y pruebas automatizadas.
- Redacción de documentación técnica.
- Ejecución de verificaciones: lint, comprobación de tipos, build de
  producción, pruebas del dominio e inspección de las cabeceras HTTP con
  `curl`.

**Modelo:** Claude Opus 5 (`claude-opus-5`), vía la extensión de Claude Code
para VS Code.

**Lo que no hizo:** no aplicó migraciones a ningún proyecto Supabase, no creó
cuentas de usuario, no modificó variables de entorno de producción, no realizó
`git push` ni alteró nada remoto. Esas acciones quedaron reservadas al equipo.

---

## 2. Qué decidió el equipo

Decisiones humanas, no delegadas a ninguna herramienta:

- Elegir el problema del reto oficial y **no ampliarlo** a una plataforma
  general de reciclaje.
- Elegir el Mercado Campesino de Tarija como primer escenario.
- El nombre, el eslogan «De residuo a recurso» y la paleta de colores.
- La apuesta de producto: trazabilidad verificable en lugar de una aplicación
  que indique dónde botar la basura.
- La regla central del dominio: **un residuo recogido no es un residuo
  aprovechado**, y el aprovechamiento exige confirmación explícita.
- No implementar IA mientras no esté validado el caso de uso.
- No crear cuentas con registro público: acceso por invitación administrativa.
- No aplicar migraciones al proyecto Supabase remoto sin autorización expresa.
- Realizar la investigación con personas del mercado y decidir qué hacer con
  sus respuestas.

⚠ **CONFIRMAR** — integrantes del equipo y responsabilidad de cada uno:

| Nombre | Rol en el equipo | Áreas en las que trabajó |
| --- | --- | --- |
| ______________ | ______________ | ______________ |
| ______________ | ______________ | ______________ |

---

## 3. Qué código fue generado o asistido por IA

Con honestidad: **la mayor parte del código de la aplicación fue escrita con
asistencia de Claude Code**, bajo instrucciones detalladas del equipo y con
revisión humana de los resultados.

| Parte del proyecto | Autoría | Verificación |
| --- | --- | --- |
| Andamiaje inicial de Next.js | `create-next-app` (plantilla oficial) | — |
| Portada pública y componentes de interfaz | Asistido por Claude Code | Lint, tipos y build ejecutados |
| Logotipo, isotipo e ilustraciones SVG | Asistido por Claude Code, según la dirección visual del equipo | Revisión visual pendiente del equipo |
| Modelo de dominio del Pasaporte (`src/lib/demo/`) | Asistido por Claude Code, reglas definidas por el equipo | Pruebas automatizadas que se ejecutan |
| Esquema SQL, RLS y funciones de transición | Asistido por Claude Code | **Sin ejecutar**: no había Docker ni CLI de Supabase |
| Pruebas automatizadas | Asistido por Claude Code | Se ejecutan con `npm test` |
| Documentación técnica | Asistido por Claude Code | Revisión del equipo pendiente |
| Textos de producto y contenido de la portada | Redacción del equipo, asistida | — |

**Dónde no hay asistencia de IA:** en la decisión de qué construir, en la
interpretación del problema y en la conversación con la comerciante del
mercado que originó el primer indicio de investigación.

### Cómo se revisó el código asistido

- Comprobación de tipos en modo estricto y ESLint en cada hito.
- Build de producción antes de cada commit.
- Pruebas automatizadas del dominio, ejecutadas y con su resultado publicado.
- Inspección manual de las cabeceras de seguridad con `curl -I`.
- Búsqueda explícita de secretos en los archivos antes de versionarlos.

**Lo que esa revisión no cubre:** no se ha verificado visualmente la interfaz
en dispositivos reales, y las políticas RLS no se han ejecutado nunca. Ver la
sección 5.

---

## 4. Cronología del trabajo

Fechas tomadas del historial de Git de este repositorio, sin alterar:

| Fecha y hora | Commit | Contenido |
| --- | --- | --- |
| 2026-12-05 15:24 | `db293e3` | Inicializar proyecto Next.js con TypeScript y Tailwind |
| 2026-12-05 15:47 | `f776589` | Instalar SDK de Supabase |
| 2026-12-05 18:26 | `f837518` | Checkpoint: portada y prototipo de trazabilidad |

Los commits posteriores a `f837518` corresponden a la etapa de construcción del
sistema funcional y están descritos en sus propios mensajes.

### Trabajo antes y durante las horas oficiales

⚠ **CONFIRMAR** — El equipo debe declarar explícitamente, porque esta
información no está en el repositorio:

- Fecha y hora de inicio oficial del evento: ______________
- Fecha y hora de cierre oficial del evento: ______________
- Qué trabajo del historial anterior queda **fuera** de esas horas:
  ______________

Lo que sí consta de forma verificable:

- Todo el historial de Git de este repositorio es del **5 de diciembre de
  2026**. No hay commits de fechas anteriores.
- No se han manipulado fechas, no se ha usado `git commit --amend`, ni
  `rebase`, ni `reset --hard`, ni `push --force`.
- No se han fabricado commits para simular actividad histórica. El trabajo
  previo se consolidó en **un único commit de referencia declarado como tal**
  (`f837518`), en lugar de dividirlo artificialmente.
- El código no se compiló ni se preparó fuera del repositorio: no hay
  artefactos importados sin declarar.

---

## 5. Limitaciones de esta declaración

Para que nadie dé por verificado algo que no lo está:

- **Las políticas RLS no se han ejecutado.** Están escritas en
  `supabase/migrations/` y sus pruebas en `supabase/tests/`, pero el entorno de
  desarrollo no tenía Docker ni la CLI de Supabase. Su corrección es una
  hipótesis hasta que alguien las corra.
- **No se ha hecho revisión visual en dispositivos reales.** El diseño
  responsive se comprobó en el código y en el HTML servido, no en pantallas.
- **No hay auditoría de seguridad.** SECURITY.md describe medidas aplicadas y
  limitaciones conocidas; no afirma que el sistema sea seguro.
- **La solución no está validada con personas.** Haber terminado el prototipo
  no prueba que sirva.
- **No hay evidencia de IA en el producto** porque no hay IA en el producto.
  Cualquier afirmación en contra sería falsa.

---

## 6. Compromisos sobre el uso de IA en el producto

Si en el futuro se implementa la funcionalidad propuesta:

1. **Supervisión humana obligatoria.** Ninguna sugerencia automática decide por
   sí sola si un material se acepta o se rechaza.
2. **Derecho a abstenerse.** Un modelo sin certeza suficiente debe decir «no lo
   sé» en lugar de adivinar.
3. **Sin fotografías de personas.** El asistente propuesto trabajaría sobre
   imágenes de material, nunca de personas identificables.
4. **Métricas publicadas antes de presumir.** No se afirmará que ECORIA tiene
   IA hasta que exista integración real, pruebas y resultados documentados.
5. **Proveedor autorizado explícitamente** por el equipo, con su coste y su
   política de datos revisados.

---

⚠ **CONFIRMAR** — Responsable de esta declaración: ______________
⚠ **CONFIRMAR** — Fecha de revisión por el equipo: ______________
