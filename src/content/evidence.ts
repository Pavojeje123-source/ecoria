/**
 * Datos, testimonios y afirmaciones del proyecto, con su procedencia.
 *
 * Regla de este archivo: **ningún dato existe sin decir de dónde viene.** La
 * procedencia es un campo obligatorio del tipo, no un comentario, así que un
 * componente no puede mostrar una cifra y omitir si está verificada. Si
 * alguien añade un dato aquí, el compilador le exige declarar su origen.
 *
 * Existe porque un jurado puede preguntar «¿de dónde sacaron eso?», y la
 * respuesta tiene que estar en el mismo sitio que el dato.
 */

export type Provenance =
  /** Lo comprobó el equipo directamente. */
  | { kind: "verificado"; detail: string }
  /** Nos lo dieron o lo citamos, pero no lo hemos contrastado con la fuente. */
  | { kind: "citado"; source: string; detail: string }
  /** Cálculo nuestro a partir de supuestos explícitos. */
  | { kind: "estimacion"; detail: string }
  /** No tenemos el dato. Se dice, no se rellena. */
  | { kind: "sin-datos"; detail: string };

export const PROVENANCE_LABELS: Record<Provenance["kind"], string> = {
  verificado: "Verificado por el equipo",
  citado: "Citado, sin verificar",
  estimacion: "Estimación propia",
  "sin-datos": "Sin datos",
};

// ---------------------------------------------------------------------------
// Magnitud del problema
// ---------------------------------------------------------------------------

export type Figure = {
  value: string;
  unit: string;
  label: string;
  provenance: Provenance;
};

/**
 * La cifra que el equipo trae como referencia de magnitud.
 *
 * Se publica tal como nos llegó y con dos advertencias deliberadas:
 *
 * 1. No hemos contrastado el número con un documento publicado de EMAT. Decir
 *    «según EMAT» sin haber visto la fuente es atribuirle algo que no podemos
 *    sostener si alguien pregunta.
 * 2. **El alcance no está claro**, y eso importa más de lo que parece. Siete
 *    toneladas diarias son una cantidad razonable para un mercado grande y muy
 *    baja para el conjunto de una ciudad del tamaño de Tarija. Si en la
 *    presentación se dice el alcance equivocado delante de alguien que conoce
 *    los volúmenes reales, la cifra deja de ayudar y empieza a restar.
 *
 * Mientras no se confirme, la interfaz no afirma el alcance.
 */
export const WASTE_VOLUME: Figure = {
  value: "7",
  unit: "toneladas al día",
  label: "Referencia de volumen de residuos en Tarija",
  provenance: {
    kind: "citado",
    source: "EMAT",
    detail:
      "Cifra que el equipo tiene como referencia. No la hemos contrastado con un documento publicado, y queda por confirmar si corresponde al Mercado Campesino o al conjunto de la ciudad.",
  },
};

/** Lo que haría falta para poder usar la cifra sin advertencias. */
export const VOLUME_OPEN_QUESTIONS: readonly string[] = [
  "Confirmar la cifra con EMAT y guardar la referencia del documento o de quién la entregó.",
  "Aclarar si las 7 toneladas corresponden al Mercado Campesino o a toda Tarija.",
  "Saber qué proporción de ese total es materia orgánica aprovechable.",
];

// ---------------------------------------------------------------------------
// Testimonio
// ---------------------------------------------------------------------------

export type Testimony = {
  name: string;
  role: string;
  /** Lo que nos dijo, parafraseado. No se presenta como cita literal. */
  account: string;
  /** Lo que ese testimonio permite afirmar, y nada más. */
  supports: string;
  /** Lo que sigue sin saberse después de escucharla. */
  stillUnknown: readonly string[];
  provenance: Provenance;
};

/**
 * Doña Fani.
 *
 * La única persona del mercado con la que el equipo ha hablado hasta ahora.
 * Por eso aparece con nombre: es una conversación real, no un personaje de
 * presentación.
 *
 * Y por eso mismo **no se le inventa nada**. No hay cita entre comillas, no
 * hay número de puesto, no hay años en el oficio, no hay cifras de cuánto
 * genera. Lo único que consta de esa conversación es lo que dice `account`.
 * Todo lo demás sería ponerle palabras en la boca a una persona que existe.
 */
export const FANI: Testimony = {
  name: "Doña Fani",
  role: "Comerciante del Mercado Campesino de Tarija",
  account:
    "Nos describió que muchos residuos se quedan mezclados en bolsas, esperando a que pase el camión recolector.",
  supports:
    "Que mezclar no es un descuido, sino lo que ocurre cuando el residuo tiene que esperar en un puesto donde el espacio y el tiempo son escasos.",
  stillUnknown: [
    "Si separar le supondría más trabajo o menos.",
    "Cuánto espacio tiene realmente para tener dos recipientes.",
    "Si le importaría saber a dónde va lo que separa.",
    "Qué tendría que pasar para que valiera la pena hacerlo.",
  ],
  provenance: {
    kind: "verificado",
    detail:
      "Conversación mantenida por el equipo. Es un testimonio, no una muestra: una persona no representa al mercado.",
  },
};

// ---------------------------------------------------------------------------
// Competencia
// ---------------------------------------------------------------------------

export type Alternative = {
  /** Categoría, no nombre propio: no señalamos a nadie. */
  category: string;
  whatItDoes: string;
  /** Qué nota distinto quien usa ECORIA. En su lenguaje, no en el nuestro. */
  difference: string;
};

/**
 * Alternativas que ya existen.
 *
 * Se describen por categoría y no por nombre: afirmar qué hace o no hace un
 * producto concreto exigiría haberlo probado, y no lo hemos hecho.
 *
 * La diferencia se escribe desde lo que **percibe la persona**, no desde la
 * arquitectura. A nadie le importa que tengamos un registro inmutable; le
 * importa saber si lo que separó sirvió para algo.
 */
export const ALTERNATIVES: readonly Alternative[] = [
  {
    category: "Aplicaciones de guía de reciclaje",
    whatItDoes:
      "Explican en qué recipiente va cada residuo y dónde están los puntos de acopio.",
    difference:
      "Te dicen qué hacer. No te dicen si sirvió. Terminas de separar y el rastro se corta ahí.",
  },
  {
    category: "Sistemas municipales de gestión de residuos",
    whatItDoes:
      "Registran rutas, camiones y toneladas recogidas a nivel de ciudad.",
    difference:
      "Miden lo que recoge el camión, no lo que hizo tu puesto. Como comerciante no apareces en ningún dato.",
  },
  {
    category: "Programas de compostaje comunitario",
    whatItDoes:
      "Recogen material orgánico y lo procesan, normalmente por acuerdo directo.",
    difference:
      "Funcionan por confianza entre quienes ya se conocen. Si no te consta a dónde fue, no hay forma de comprobarlo.",
  },
  {
    category: "Planillas y registros en papel",
    whatItDoes: "Anotan entregas y pesos a mano.",
    difference:
      "Lo que anota una sola parte no lo confirma nadie. Un número escrito por quien entrega y un número confirmado por quien recibe no valen lo mismo.",
  },
];

/** La diferencia en una frase, por si solo hay tiempo para una. */
export const CORE_DIFFERENCE =
  "Las demás soluciones registran que un residuo fue recogido. ECORIA distingue si además fue aprovechado, y exige que lo confirme quien lo recibió.";

// ---------------------------------------------------------------------------
// Viabilidad económica
// ---------------------------------------------------------------------------

export type CostLine = {
  concept: string;
  /** Lo que se sabe del coste. Casi siempre: todavía nada. */
  provenance: Provenance;
};

/**
 * Qué cuesta sostener ECORIA.
 *
 * No hay cifras porque no las tenemos, y poner números inventados en un modelo
 * económico es la forma más rápida de que un jurado deje de creer el resto.
 * Lo que sí se puede decir con precisión es **la estructura del coste**: qué
 * partidas existen y cuáles son casi cero por decisiones ya tomadas.
 */
export const COST_STRUCTURE: readonly CostLine[] = [
  {
    concept: "Alojamiento de la aplicación",
    provenance: {
      kind: "verificado",
      detail:
        "Hoy, cero: el plan gratuito de Vercel cubre el tráfico actual. Dejará de ser cero cuando haya uso real.",
    },
  },
  {
    concept: "Base de datos y autenticación",
    provenance: {
      kind: "verificado",
      detail:
        "Hoy, cero: el plan gratuito de Supabase. El salto de precio llega por volumen de datos, no por número de usuarios.",
    },
  },
  {
    concept: "Dependencias de software",
    provenance: {
      kind: "verificado",
      detail:
        "Cero. Cinco dependencias de producción, todas libres. No hay licencias que pagar, y los iconos e ilustraciones son propios.",
    },
  },
  {
    concept: "Recipientes y señalización en los puestos",
    provenance: {
      kind: "sin-datos",
      detail:
        "Es probablemente el coste principal y es físico, no de software. No sabemos cuántos puestos ni cuánto cuesta un recipiente adecuado en Tarija.",
    },
  },
  {
    concept: "Quién acompaña a los comerciantes al empezar",
    provenance: {
      kind: "sin-datos",
      detail:
        "Alguien tiene que estar en el mercado los primeros días. No sabemos si sería la administración del mercado, un voluntariado o personal contratado.",
    },
  },
  {
    concept: "Transporte de lo separado hasta el receptor",
    provenance: {
      kind: "sin-datos",
      detail:
        "Depende de si el receptor recoge o hay que llevarlo, y de la distancia. Sin receptor confirmado no hay forma de estimarlo.",
    },
  },
];

export type SustainabilityPath = {
  title: string;
  description: string;
  /** Qué tendría que ser verdad para que esta vía funcione. */
  requires: string;
};

/**
 * Vías de sostenimiento, en orden de cuán creíbles son hoy.
 *
 * Ninguna está acordada con nadie. Son las que encajan con un sistema cuyo
 * valor es la trazabilidad verificable, y cada una lleva escrita su condición.
 */
export const SUSTAINABILITY_PATHS: readonly SustainabilityPath[] = [
  {
    title: "El software como coste casi nulo",
    description:
      "La parte digital se sostiene sola mientras el volumen sea el de un mercado. Eso no es un modelo de negocio, pero cambia la pregunta: lo que hay que financiar es el cambio de hábito y los recipientes, no la aplicación.",
    requires: "Nada. Ya es así, y es la única pieza que podemos afirmar hoy.",
  },
  {
    title: "El receptor paga por material trazado",
    description:
      "Quien hace compost o alimenta animales necesita material limpio y saber de dónde viene. Un lote con origen y confirmación vale más que una bolsa anónima.",
    requires:
      "Que exista un receptor en Tarija con capacidad, y que la trazabilidad le resuelva un problema que hoy le cueste dinero.",
  },
  {
    title: "La administración del mercado lo asume como servicio",
    description:
      "Menos residuo mezclado significa menos volumen que sacar y una gestión más ordenada. El beneficio sería del propio mercado.",
    requires:
      "Saber cuánto le cuesta hoy al mercado gestionar lo que no se separa. No lo sabemos.",
  },
  {
    title: "Programa público o cooperación",
    description:
      "Un piloto medido puede financiarse como proyecto ambiental, y el sistema produce justamente la evidencia que ese tipo de programa pide.",
    requires:
      "Datos de un piloto real. Es la vía que llega después de las otras, no antes.",
  },
];

// ---------------------------------------------------------------------------
// Impacto y su medición
// ---------------------------------------------------------------------------

export type Indicator = {
  name: string;
  question: string;
  /** De dónde saldría el número. */
  source: string;
  /**
   * Si el propio sistema lo produce sin pedir nada extra.
   *
   * Es la propiedad interesante: el Pasaporte no necesita una encuesta para
   * medirse, porque medir es lo mismo que registrar.
   */
  automatic: boolean;
};

export const IMPACT_INDICATORS: readonly Indicator[] = [
  {
    name: "Tasa de confirmación",
    question:
      "De los lotes que un puesto declaró entregados, ¿cuántos confirmó una contraparte?",
    source: "Eventos pickup_confirmed frente a delivery_declared.",
    automatic: true,
  },
  {
    name: "Tasa de aprovechamiento real",
    question:
      "De los lotes recibidos, ¿cuántos llegaron a aprovechamiento confirmado con destino registrado?",
    source: "Eventos valorization_confirmed frente a reception_confirmed.",
    automatic: true,
  },
  {
    name: "Brecha entre lo declarado y lo recibido",
    question: "¿Cuánto se pierde o se gana entre el puesto y el destino?",
    source:
      "declared_value frente a received_value, comparados solo dentro de la misma unidad y procedencia.",
    automatic: true,
  },
  {
    name: "Motivos de rechazo",
    question: "¿Por qué se rechaza lo que se rechaza?",
    source: "Campo rejection_reason de los eventos reception_rejected.",
    automatic: true,
  },
  {
    name: "Puestos que repiten",
    question:
      "¿Cuántos declaran un segundo lote después del primero, y cuántos siguen a las cuatro semanas?",
    source: "Fechas de los lotes por created_by.",
    automatic: true,
  },
  {
    name: "Tiempo de registro",
    question: "¿Cuánto tarda alguien en declarar un lote?",
    source:
      "Hoy no se mide. Requeriría cronometrar en el mercado o instrumentar el formulario.",
    automatic: false,
  },
  {
    name: "Volumen desviado del relleno sanitario",
    question: "¿Cuánto residuo orgánico dejó de terminar mezclado?",
    source:
      "Suma de cantidades aprovechadas, por unidad. Para convertirlo a toneladas haría falta pesar, y hoy muchas cantidades son estimaciones en bolsas.",
    automatic: false,
  },
];

/** Por qué la medición no es un añadido. */
export const MEASUREMENT_NOTE =
  "Cinco de los siete indicadores salen del propio historial de eventos, sin encuestas ni formularios adicionales. No es casualidad: un sistema cuyo contenido es quién confirmó qué y cuándo ya contiene su propia medición. Los dos que no, se dicen igual.";

// ---------------------------------------------------------------------------
// Inteligencia artificial
// ---------------------------------------------------------------------------

/**
 * La postura pública sobre IA.
 *
 * Esto se publica porque la alternativa —callarlo— deja que alguien suponga
 * que hay un modelo donde no hay nada.
 */
export const AI_POSITION = {
  today:
    "ECORIA no tiene ninguna funcionalidad de inteligencia artificial. Ni modelos, ni llamadas a proveedores, ni clasificación automática.",
  proposal:
    "Hay una propuesta evaluada: un asistente que, a partir de una fotografía, sugiera el tipo de residuo y avise de posible contaminación con material no orgánico.",
  dataItWouldUse:
    "Una fotografía del material, tomada en el momento de declarar el lote, y nada más. Sin identificador del puesto, sin nombre y sin ubicación junto a la imagen.",
  whatItWouldNotDo:
    "No confirmaría etapas, no rechazaría lotes y no decidiría nada. Un modelo no puede ser contraparte en una cadena de custodia: el valor del Pasaporte está en que cada confirmación tenga una persona detrás.",
  baseline:
    "La referencia a batir no es otro modelo: es «repetir lo que este puesto declaró la última vez». Un clasificador que acierte el 85 % no sirve si esa regla simple acierta el 90 %.",
  condition:
    "No se construye hasta que el equipo valide el caso de uso y autorice un proveedor. Mientras eso no ocurra, no se dirá que ECORIA tiene IA.",
} as const;
