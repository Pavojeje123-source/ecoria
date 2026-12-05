# Estado frente a los criterios de evaluación

> **Aviso sobre este documento.** El texto oficial de la rúbrica del Hackathon
> 2026 no está en el repositorio, así que los seis criterios de abajo son
> **nuestra lectura** de lo que se evalúa, no una cita. Antes de usar esto para
> preparar la presentación hay que sustituir los encabezados por los criterios
> literales y revisar si alguna fila sobra o falta.
>
> **No hay puntuaciones en este documento, ni propias ni estimadas.** Poner un
> número sería inventarlo. Cada criterio dice qué existe, qué falta y qué
> evidencia haría falta para defenderlo.

Fecha del estado: **5 de diciembre de 2026.**

---

## Resumen en una línea por criterio

| Criterio | Qué se puede demostrar hoy |
| --- | --- |
| A. Innovación | La idea está definida y es demostrable en `/demo`; su valor no está validado con usuarios |
| B. Implementación técnica | Dos rutas públicas funcionando, acceso y panel; la base de datos está escrita y sin aplicar |
| C. Seguridad | Cabeceras y protección de rutas comprobadas; RLS escrito y **sin ejecutar nunca** |
| D. Impacto y viabilidad | El problema está documentado; no hay receptores confirmados ni datos de campo |
| E. Experiencia de usuario | Interfaz propia, responsive y accesible por construcción; sin pruebas con comerciantes |
| F. Uso de IA | **Ninguna funcionalidad de IA.** Hay un plan de evaluación y una declaración de herramientas |

---

## A. Innovación y diferenciación

**Qué existe.** La propuesta no es «una app para saber dónde botar la basura».
Es una distinción concreta: **un residuo recogido no es un residuo
aprovechado**, y casi todos los sistemas los cuentan igual. De ahí salen tres
invariantes implementadas en código y probadas:

1. `registrado` ≠ `confirmado` — lo que alguien declara frente a lo que una
   contraparte verifica.
2. El aprovechamiento exige confirmación del receptor **y** destino registrado,
   que son dos pasos distintos.
3. Las cantidades solo se suman dentro del mismo par unidad + procedencia.

**Evidencia disponible.** `/demo` recorre las cinco etapas con datos
ficticios y muestra la distinción en pantalla. 107 pruebas automatizadas que se
ejecutan y pasan. La regla central está escrita dos veces de forma
independiente: en `src/lib/demo/rules.ts` y en
`supabase/migrations/20261205190200_lifecycle_functions.sql`.

**Qué falta.** Que la distinción le importe a alguien. Hemos hablado con **una**
comerciante. No sabemos si la trazabilidad resuelve un problema que ella tenga
o un problema que nos interesa a nosotros.

**Qué evidencia haría falta.** El guion de
[`validacion-pasaporte.md`](validacion-pasaporte.md) aplicado a 8–10 personas
del Mercado Campesino, con las respuestas anotadas sin corregirlas.

---

## B. Implementación técnica

**Qué existe y se puede demostrar ahora mismo.**

| Elemento | Estado | Cómo se comprobó |
| --- | --- | --- |
| Portada pública | Funciona, estática | `npm run build`, servidor real |
| Prototipo `/demo` | Funciona completo, sin backend | Recorrido manual de las cinco etapas |
| `/acceso` | Responde; prerenderizado parcial | `curl` → 200 |
| `/panel` | Responde; protegido | `curl` → 307 a `/acceso` sin sesión |
| Renovación de sesión | Escrita en `src/proxy.ts` | Registrada en el build como Proxy |
| 107 pruebas automatizadas | Pasan | `npm test` |
| Lint y tipos | Limpios | `npm run lint`, `npm run typecheck` |
| Dependencias de producción | 5 | `package.json` |

**Qué falta.**

- **Las migraciones no se han aplicado a ninguna base de datos.** Ni local ni
  remota. Es la carencia más grande del proyecto y condiciona casi todo lo
  demás.
- `/panel/lotes` y `/panel/lotes/[id]` no están construidas.
- Nunca se ha iniciado sesión de verdad: no existe ninguna cuenta.
- No hay integración continua.

**Qué evidencia haría falta.** Aplicar las migraciones (`npx supabase start`
con Docker, o autorización para el proyecto remoto), crear cuentas de prueba, y
recorrer el ciclo de vida completo de un lote real guardado en PostgreSQL.

---

## C. Seguridad

Este criterio es el que tiene la brecha más clara entre lo escrito y lo
demostrado, y conviene no disimularla.

**Comprobado de verdad.**

| Medida | Cómo se comprobó |
| --- | --- |
| Ocho cabeceras de seguridad en todas las rutas | `curl -I` sobre `/`, `/demo`, `/acceso`, `/panel` |
| HSTS solo en producción | Comparación entre `next dev` y `next start` |
| Protección de `/panel/*` | 307 a `/acceso` en las tres rutas |
| Redirección abierta cerrada | `?next=https://otro-sitio` y `?next=//otro-sitio` acaban en `/panel` |
| La clave publicable no viaja al navegador | 0 coincidencias en `.next/static/` y en el HTML servido |
| `.env*` fuera de git | `git check-ignore` |
| Sin secretos en lo versionado | Búsqueda de JWT, claves y claves privadas en cada archivo del índice |
| 0 vulnerabilidades en dependencias | `npm audit` |

**Escrito, analizado sintácticamente, nunca ejecutado.**

- Las cuatro migraciones: RLS en las cuatro tablas, políticas por operación,
  cero grants de escritura para `authenticated`, 11 funciones
  `SECURITY DEFINER` con `search_path` fijado, historial *append-only*, rol
  protegido por tres capas.
- Las 61 aserciones pgTAP de `supabase/tests/`.

Lo analizado es la gramática, con el analizador de PostgreSQL. Eso descarta
errores de sintaxis. **No descarta que una política conceda algo que no
debería**, que es justamente lo que importa.

**Qué falta, además de ejecutar lo anterior.**

- MFA para las cuentas `admin`, que son las que pueden cambiar roles ajenos.
- CSP con nonce para retirar `'unsafe-inline'`. Hoy no se puede: el nonce exige
  render dinámico en cada visita y la portada es estática.
- Límite de frecuencia propio. Hoy se depende del de Supabase Auth.
- Revisión de privacidad antes de recoger datos de comerciantes reales.
- Ninguna auditoría externa. **No afirmamos que el sistema sea seguro.**

**Qué evidencia haría falta.** La salida de `npx supabase test db` con las 61
aserciones, y la de los *advisors* de seguridad de Supabase sobre el esquema
aplicado.

---

## D. Impacto y viabilidad

**Qué existe.** El problema está tomado del reto oficial y acotado a un sitio
concreto: el Mercado Campesino de Tarija. Los cuatro roles del sistema
corresponden a personas que ya existen en ese mercado.

**Qué falta, y es sustancial.**

- **No sabemos si hay receptores en Tarija.** Ni una planta de compostaje, ni
  un criadero, ni un biodigestor con capacidad y disposición de recibir
  material. Todo el valor del Pasaporte depende de que exista un destino real,
  y eso no está verificado. En el código no se nombra ninguna organización
  precisamente por esto.
- No hay medición de cuánto residuo orgánico genera el mercado.
- No hay modelo de sostenimiento: quién paga el sistema y quién lo opera.
- No sabemos por qué no se separa hoy. Puede ser falta de recipientes, de
  tiempo, de espacio o de destino, y la solución correcta es distinta en cada
  caso.

**Qué evidencia haría falta.** Una conversación con la administración del
mercado, otra con al menos un receptor potencial, y una estimación de volumen
—aunque sea gruesa— de una jornada.

---

## E. Experiencia de usuario

**Qué existe.** Identidad visual propia (logotipo, isotipo e ilustraciones SVG
escritos a mano, sin biblioteca de iconos). Paleta y tipografía definidas como
tokens CSS. Diseño responsive real, menú móvil, enlace de salto al contenido,
foco visible, `role="alert"` en los errores de formulario. El formulario de
acceso funciona sin JavaScript, porque una conexión irregular en un mercado no
es un caso excepcional.

En `/demo`, decisiones tomadas pensando en una jornada de trabajo: pocos pasos,
botones grandes, la unidad se elige antes del número, y **nunca se exige una
cantidad exacta** —«a ojo» es una respuesta válida y queda marcada como
estimación en lugar de disfrazarse de medición.

**Qué falta.** Nadie que trabaje en el mercado lo ha usado. Todo lo anterior
son decisiones razonadas, no decisiones validadas. Tampoco hay prueba con
lector de pantalla ni medición de contraste con herramienta.

**Qué evidencia haría falta.** Observar a tres o cuatro comerciantes
registrando un lote sin ayuda, y anotar dónde se detienen.

---

## F. Uso de inteligencia artificial

**ECORIA no tiene ninguna funcionalidad de IA.** Ni modelos, ni llamadas a
proveedores, ni clasificación automática. No se declara ninguna.

**Qué existe en su lugar.**

- [`ai-evaluation-plan.md`](ai-evaluation-plan.md): la propuesta de un asistente
  de clasificación visual, **con su alternativa sin IA**, los casos de prueba
  etiquetados por personas que haría falta, las métricas con las que se
  decidiría si sirve, y la supervisión humana obligatoria.
- [`ai-usage.md`](ai-usage.md): declaración de las herramientas de IA usadas
  para **construir** el proyecto (ChatGPT y Claude Code), que es otra cosa y no
  debe confundirse con que el producto tenga IA.

**Qué falta.** Todo lo que haría de esto una funcionalidad: validación del caso
de uso por el equipo, autorización de un proveedor, el conjunto de prueba
etiquetado, la integración y los resultados medidos.

**Postura.** No se implementa hasta que el equipo valide el caso de uso y
autorice el proveedor, y no se afirmará que ECORIA tiene IA hasta que exista
integración real con pruebas y resultados documentados.

---

## Las tres cosas que más cambiarían este documento

En orden de cuánto desbloquean:

1. **Aplicar las migraciones y ejecutar las pruebas pgTAP.** Convierte el
   criterio C de «escrito» a «demostrado» y desbloquea el resto de B.
2. **Hablar con un receptor potencial en Tarija.** Es lo único que puede
   sostener el criterio D, y ninguna cantidad de código lo sustituye.
3. **Aplicar el guion de campo a 8–10 comerciantes.** Da evidencia para A y E
   a la vez.
