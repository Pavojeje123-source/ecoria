# Decisiones de producto ya tomadas

Este archivo existe porque estas decisiones **no estaban escritas en ninguna
parte del repositorio** y se perdieron al continuar el trabajo en otra sesión.
A partir de ahora viven aquí: cualquiera que retome ECORIA las encuentra sin
tener que recordarlas.

**No se vuelven a preguntar y no se cambian sin una decisión explícita del
equipo.**

---

## Confirmadas

### 1. Tipo de aplicación: web y móvil

Decisión del equipo: **ambas**.

Cómo está implementado hoy: una aplicación web responsive, diseñada
primero para móvil. Funciona en el teléfono de un comerciante y en una
computadora de escritorio con el mismo código.

Lo que **no** hay, y conviene no confundir: **no existe una aplicación nativa**
de Android ni de iOS, ni está empaquetada para publicarse en una tienda. Si
«móvil» significaba una aplicación instalable, eso es trabajo que no está hecho
ni planificado en el alcance actual. Si significaba que se use cómodamente
desde el teléfono, está cubierto.

### 2. Usuarios: todos los perfiles previstos

Decisión del equipo: **todos**.

Cómo está implementado: los cuatro perfiles existen en el modelo de datos como
roles, cada uno con permisos distintos y comprobados:

| Perfil | Rol en el sistema |
| --- | --- |
| Comerciantes del mercado | `merchant` |
| Personal de limpieza y recolección | `collector` |
| Posibles receptores | `receiver` |
| Administración del mercado | `admin` |

Ninguno de estos perfiles usa ECORIA todavía: no existe ninguna cuenta.

### 3. Funcionamiento sin conexión: no

Decisión del equipo: **no**.

Consecuencia que conviene tener presente, porque es una limitación real en un
mercado: **la aplicación necesita conexión para todo lo que guarda datos.** El
formulario de acceso funciona sin JavaScript —es un `<form>` con una Server
Action— pero no funciona sin red.

Si en el campo aparece que la conexión del Mercado Campesino es intermitente,
esta decisión habrá que revisarla, y revisarla **no es gratis**: registrar
lotes sin conexión obliga a resolver qué pasa cuando dos personas confirman la
misma etapa desde dispositivos que no se han sincronizado. El historial del
Pasaporte es *append-only* y las etapas son únicas por lote justamente para
que no haya ambigüedad; el modo sin conexión introduce esa ambigüedad de
vuelta.

Por eso la decisión «no» es coherente con el diseño actual, y cambiarla es un
cambio de arquitectura, no una funcionalidad añadida.

---

## Las otras cinco respuestas: no recuperadas

El cuestionario inicial tenía **ocho** preguntas. Solo se conservan las tres de
arriba.

Las otras cinco **no están en el repositorio**. Se buscaron en todos los
archivos de documentación y de código, en el historial de Git y en
[`ai-usage.md`](ai-usage.md), donde sí se registran otras decisiones del
equipo. No aparecen.

**No se inventan.** Poner aquí cinco respuestas plausibles sería peor que
dejarlas en blanco: alguien las tomaría por decisiones del equipo y
construiría sobre ellas.

Lo que hace falta para cerrarlas:

1. Recuperar el enunciado de las cinco preguntas que faltan, de donde se haya
   respondido el cuestionario.
2. Anotarlas aquí con su respuesta, en el mismo formato que las tres de arriba:
   decisión, cómo está implementada y qué no cubre.

Mientras eso no ocurra, el desarrollo continúa respetando las tres decisiones
confirmadas. Ninguna de las cinco ausentes ha bloqueado nada hasta ahora,
porque las decisiones que sí se han tomado por el camino están documentadas
donde corresponde:

| Decisión | Dónde está escrita |
| --- | --- |
| Modelo de datos, roles y permisos | [`database.md`](database.md) |
| Quién asigna las contrapartes de un lote (abierta) | [`database.md`](database.md) §9 |
| Postura y condiciones sobre IA | [`ai-evaluation-plan.md`](ai-evaluation-plan.md) |
| Herramientas de IA usadas para construir | [`ai-usage.md`](ai-usage.md) |
| Contrato de seguridad | [`../SECURITY.md`](../SECURITY.md) |
| Procedencia de cada dato público | `src/content/evidence.ts` |
