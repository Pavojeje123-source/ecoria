import { Eyebrow } from "@/components/ui/Eyebrow";
import { IconAlert } from "@/components/visuals/icons";

type QuestionGroup = {
  code: string;
  topic: string;
  intent: string;
  questions: readonly string[];
};

/**
 * Guion de validación.
 *
 * Las preguntas son abiertas y evitan sugerir la respuesta: queremos saber si
 * esto sirve, no escuchar que sí. Están en la página a propósito — que el
 * prototipo lleve sus propias preguntas pendientes es parte de ser honestos
 * sobre en qué punto estamos.
 */
const GROUPS: readonly QuestionGroup[] = [
  {
    code: "01",
    topic: "¿Se entiende para qué sirve?",
    intent: "Comprensión sin explicación previa.",
    questions: [
      "Mirando esta pantalla, ¿para qué cree que sirve?",
      "Si tuviera que explicárselo a la persona del puesto de al lado, ¿qué le diría?",
      "¿Qué esperaría que pasara después de usarlo?",
    ],
  },
  {
    code: "02",
    topic: "¿Registrar un lote resultaría sencillo?",
    intent: "Facilidad real, observada y no preguntada.",
    questions: [
      "¿Qué haría primero en esta pantalla? (observar sin guiar)",
      "¿En qué momento de su jornada podría hacer esto?",
      "¿Cuántas veces al día tendría sentido anotarlo?",
    ],
  },
  {
    code: "03",
    topic: "¿Qué información costaría dar?",
    intent: "Detectar datos que no están al alcance del puesto.",
    questions: [
      "De todo lo que pide, ¿qué sería lo más difícil de responder?",
      "¿Tiene balanza en el puesto? Si no, ¿cómo calcula cuánto es?",
      "¿Le incomodaría que quede registrado lo que su puesto genera?",
    ],
  },
  {
    code: "04",
    topic: "¿Separaría sus residuos con este proceso?",
    intent: "Distancia entre la intención y la práctica.",
    questions: [
      "¿Qué tendría que pasar para que aparte los restos todos los días?",
      "¿Dónde los pondría mientras esperan a que los recojan?",
      "¿Qué hace hoy con los restos de frutas y verduras?",
    ],
  },
  {
    code: "05",
    topic: "¿Qué podría impedir usarlo?",
    intent: "Buscar activamente las razones del no.",
    questions: [
      "En un día muy cargado, ¿qué le impediría usar esto?",
      "¿Qué pasaría si se le olvida anotar un lote?",
      "¿Qué le haría dejar de usarlo después de una semana?",
    ],
  },
  {
    code: "06",
    topic: "¿Qué necesitaría del personal de limpieza?",
    intent: "La cadena se rompe si la recolección vuelve a mezclar.",
    questions: [
      "¿Qué ocurre hoy cuando pasan a recoger por su puesto?",
      "¿Qué necesitaría de ellos para que valga la pena separar?",
      "¿Ha visto si lo separado se vuelve a mezclar al recogerlo?",
    ],
  },
  {
    code: "07",
    topic: "¿Qué debería cumplir un posible receptor?",
    intent: "Condiciones de confianza, en sus propias palabras.",
    questions: [
      "¿Qué tendría que cumplir alguien para que le entregue sus restos?",
      "¿Le interesaría saber en qué terminan?",
      "¿Esperaría algo a cambio? ¿Qué sería justo?",
    ],
  },
];

export function ValidationQuestions() {
  return (
    <section
      id="validacion"
      aria-labelledby="validacion-titulo"
      className="scroll-mt-32 border-t border-forest/10 bg-white"
    >
      <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="max-w-3xl">
          <Eyebrow>Lo que vamos a validar</Eyebrow>
          <h2
            id="validacion-titulo"
            className="mt-6 text-[1.625rem] leading-[1.14] font-semibold tracking-[-0.02em] text-forest text-balance sm:text-3xl lg:text-[2.25rem]"
          >
            Las preguntas que llevamos al Mercado Campesino.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
            Construir el prototipo era el primer paso; validarlo con quienes lo
            usarían es el siguiente. Este es el guion con el que lo llevamos a
            comerciantes, personal de recolección y posibles receptores, para
            comprobar cómo encaja en su jornada real y qué hay que ajustar.
          </p>

          <p className="mt-6 flex gap-3 rounded-2xl border border-forest/12 bg-cream px-4 py-4 text-sm leading-relaxed text-forest sm:px-5">
            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-mint text-green">
              <IconAlert className="h-3.5 w-3.5" />
            </span>
            <span>
              Cómo preguntar: mostrar antes de explicar, no defender el
              prototipo, anotar las palabras exactas y tratar un «no me sirve»
              como el hallazgo más valioso de la conversación.
            </span>
          </p>
        </div>

        <ul className="mt-12 grid gap-5 lg:grid-cols-2 lg:gap-6">
          {GROUPS.map(({ code, topic, intent, questions }) => (
            <li key={code}>
              <article className="flex h-full flex-col rounded-2xl border border-forest/10 bg-cream p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-semibold text-forest sm:text-lg">
                    {topic}
                  </h3>
                  <span className="font-mono text-[0.6875rem] tracking-[0.14em] text-muted/70">
                    {code}
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-[0.5625rem] tracking-[0.12em] text-green uppercase">
                  {intent}
                </p>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {questions.map((question) => (
                    <li
                      key={question}
                      className="flex gap-3 text-sm leading-relaxed text-muted"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full border border-sage"
                      />
                      {question}
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
