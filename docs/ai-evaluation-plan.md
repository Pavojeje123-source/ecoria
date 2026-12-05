# Plan de evaluación de una funcionalidad de IA

> **ECORIA no tiene ninguna funcionalidad de inteligencia artificial.** Este
> documento es una propuesta y un plan para decidir si merece la pena
> construirla. No hay modelo, no hay proveedor elegido, no hay llamadas a
> ninguna API y no hay resultados. Nada de lo que aquí se describe está
> implementado.
>
> Sobre las herramientas de IA usadas para **escribir** el proyecto, ver
> [`ai-usage.md`](ai-usage.md). Son cosas distintas y conviene no mezclarlas:
> usar un asistente para programar no hace que el producto tenga IA.

---

## 1. El caso de uso propuesto

**Asistente de clasificación visual en el momento de declarar un lote.**

Quien atiende un puesto fotografía lo que va a entregar y el sistema propone
el tipo de residuo (`frutas`, `verduras`, `mixto`, `otros`) y una señal de si
parece haber contaminación con material no orgánico —plástico, papel, vidrio.

La persona **confirma o corrige** la propuesta. Nunca se guarda una
clasificación que no haya pasado por ella.

### Qué problema resolvería

En el prototipo, elegir el tipo de residuo es un paso más en un formulario que
alguien rellena en medio de una jornada de trabajo. Si ese paso se puede
reducir a confirmar una sugerencia, el formulario se acorta. Y la señal de
contaminación tendría un valor distinto: avisar **antes** de la entrega, en
lugar de que el problema aparezca como un rechazo en recepción, cuando ya no
se puede corregir.

### Por qué todavía no se construye

Porque no sabemos si ese paso es un problema. Nadie que trabaje en el mercado
ha usado el formulario. Es perfectamente posible que elegir entre cuatro
botones no le cueste nada a nadie, y entonces esto sería una solución buscando
un problema, con coste, con riesgo de privacidad y sin beneficio.

---

## 2. La alternativa sin IA, que va primero

Antes de evaluar un modelo hay que medir contra lo que ya se puede hacer sin
él. Es posible que gane la alternativa simple, y en ese caso el proyecto se
ahorra una dependencia externa, un coste por consulta y un problema de datos
personales.

| Alternativa | Qué cuesta | Qué resuelve |
| --- | --- | --- |
| **A. Cuatro botones grandes** (lo que ya existe) | Nada. Ya está construido | Todo, si elegir no es el problema |
| **B. Recordar la última elección del puesto** | Una consulta. Sin modelo | Un puesto de verduras declara verduras casi siempre: acertaría la mayoría de las veces |
| **C. Valor por defecto según la hora** | Trivial | Poco, pero es casi gratis |
| **D. Lista de comprobación de contaminación** (tres casillas) | Nada | La señal de contaminación, sin fotografía ni modelo |

**La opción B es la que hay que batir.** Un clasificador que acierte el 85 % no
sirve de nada si «repetir lo último que declaró este puesto» acierta el 90 %.
Esa comparación es la primera medición que hay que hacer, y se puede hacer con
los datos del propio sistema en cuanto haya unas semanas de uso real, **sin
tocar un modelo**.

La opción D merece atención aparte: resuelve la parte más valiosa —avisar de
contaminación antes de entregar— sin fotografía, sin modelo y sin datos
personales. Si funciona, el caso de uso de IA se queda reducido a ahorrar un
toque en un formulario.

---

## 3. Conjunto de prueba

Sin un conjunto de prueba etiquetado por personas, cualquier afirmación sobre
la calidad del modelo es una impresión. Esto es lo que haría falta **antes** de
integrar nada.

**Tamaño mínimo: 400 fotografías**, tomadas en el Mercado Campesino, con la
cámara de un teléfono corriente y en las condiciones reales de un puesto —luz
desigual, fondo desordenado, material mojado, bolsas a medio cerrar.

Distribución buscada:

| Categoría | Imágenes | Por qué |
| --- | --- | --- |
| `verduras` limpio | 80 | Caso mayoritario esperado |
| `frutas` limpio | 80 | Caso mayoritario esperado |
| `mixto` | 80 | El caso difícil: la frontera con los otros dos es borrosa |
| `otros` | 40 | Poco frecuente, pero debe reconocerse |
| Contaminado con no orgánico | 80 | La señal que más valor tendría |
| Casos límite deliberados | 40 | Fotos malas, encuadres parciales, cosas que no son residuo |

**Etiquetado.** Cada imagen etiquetada de forma independiente por **dos
personas** del equipo. Donde no coincidan, una tercera decide y el desacuerdo
se anota.

Ese desacuerdo no es un estorbo: es el techo. **Si dos personas no se ponen de
acuerdo en el 15 % de las fotos, exigirle al modelo más del 85 % no tiene
sentido.** La concordancia entre humanos se mide primero y se publica junto a
los resultados del modelo.

Los casos límite se reservan: no se usan para elegir el proveedor, solo para
medir el elegido. Si no, se acaba eligiendo el modelo que mejor encaja con las
fotos que ya se miraron.

---

## 4. Métricas

Por categoría, nunca solo en agregado. Una exactitud global del 90 % puede
esconder que `mixto` —la categoría que importa— se falla la mitad de las veces.

| Métrica | Qué dice | Umbral propuesto |
| --- | --- | --- |
| **Precisión** por categoría | De lo que el modelo llamó X, cuánto era X | ≥ 0,85 |
| **Exhaustividad** por categoría | De lo que era X, cuánto encontró | ≥ 0,80 |
| **F1** por categoría | Las dos anteriores en un número | ≥ 0,82 |
| **Matriz de confusión** completa | Qué se confunde con qué | Revisión manual |
| **Tasa de abstención** | Con qué frecuencia dice «no estoy seguro» | 5–15 % |
| **Exhaustividad en contaminación** | De lo contaminado, cuánto detecta | ≥ 0,90 |
| **Coste por consulta** | En bolivianos | Decisión del equipo |
| **Latencia** | De la foto a la propuesta | < 3 s en red móvil |
| **Mejora sobre la alternativa B** | Puntos de acierto por encima de «repetir lo último» | ≥ 10 puntos |

### Dos cosas sobre estos umbrales

**La abstención tiene un mínimo, no solo un máximo.** Un modelo que nunca duda
sobre fotos malas está adivinando con aplomo, y eso es peor para quien lo usa
que decir «no sé»: una propuesta equivocada y segura se confirma sin mirar.

**Los dos errores no cuestan lo mismo.** Decir «está contaminado» cuando no lo
está hace que alguien revise una bolsa que estaba bien: molesta. Decir «está
limpio» cuando hay plástico deja que el problema llegue al receptor y acabe en
un rechazo. Por eso la exhaustividad en contaminación tiene el umbral más alto
de la tabla, aunque cueste precisión.

**Si no se alcanzan los umbrales, no se implementa.** Y si se alcanzan pero la
alternativa B queda a menos de 10 puntos, tampoco: la diferencia no paga la
dependencia.

---

## 5. Supervisión humana

No es una recomendación. Es la condición para que esto se construya.

- **La propuesta del modelo nunca se guarda sola.** Se guarda lo que la
  persona confirma. El evento registra qué propuso el modelo y qué eligió la
  persona, por separado, para poder medir el desacuerdo con el uso real.
- **La propuesta no se preselecciona.** Se muestra como sugerencia y hay que
  tocarla. Una opción ya marcada se confirma sin leer, y entonces la
  supervisión es decorativa.
- **La contaminación es un aviso, nunca un rechazo automático.** Rechazar un
  lote es una decisión de una persona con nombre, y así queda en el historial.
  Un modelo no puede ser contraparte en una cadena de custodia: el valor del
  Pasaporte está en que cada confirmación tenga alguien detrás.
- **Se puede declarar sin foto.** Siempre. Si el modelo no responde, si no hay
  red o si alguien no quiere fotografiar su puesto, los cuatro botones siguen
  ahí.
- **Revisión mensual del desacuerdo.** Si las personas corrigen al modelo más
  de lo esperado, se retira la sugerencia hasta entenderlo.

---

## 6. Privacidad

Una fotografía en un puesto de mercado **captura más que residuos**: manos,
caras de quien pasa, la mercancía, el puesto identificable.

Por eso, si esto se construye:

- La imagen se usa para la consulta y **no se almacena**. Se guarda la
  clasificación, no la foto.
- No se envía ningún identificador del puesto ni de la persona junto a la
  imagen.
- Hay que decir en pantalla, antes de la primera foto, que la imagen sale hacia
  un tercero y qué tercero es.
- Si no se puede garantizar que el proveedor no entrena con las imágenes, no se
  usa ese proveedor.

Esto por sí solo puede bastar para descartar el caso de uso, y es una razón
legítima para hacerlo.

---

## 7. Qué tendría que pasar para empezar

En orden. Ninguno de estos pasos se salta.

1. **Comprobar que el problema existe:** observar a comerciantes usando el
   formulario y ver si elegir el tipo les cuesta algo.
2. **Medir la alternativa B** con datos reales de uso. Si gana, se cierra el
   plan.
3. **Decidir sobre la privacidad:** si el equipo acepta que haya fotografías,
   con las condiciones de la sección 6.
4. **Construir el conjunto de prueba** de 400 imágenes con doble etiquetado, y
   medir la concordancia entre personas.
5. **El equipo valida el caso de uso y autoriza un proveedor concreto.** Sin
   esta decisión explícita no se integra nada.
6. **Evaluar** contra los umbrales de la sección 4, con los casos límite
   reservados.
7. **Publicar los resultados** —incluidos los malos— en este documento, antes
   de activarlo para nadie.

Mientras los siete pasos no estén cumplidos, ECORIA no tiene IA y no se dirá
que la tiene.
