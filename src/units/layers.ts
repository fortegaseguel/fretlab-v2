import type { Unit } from "../advanced-catalog";
import { layerExample, type Exercise, type Size } from "../layers";

/**
 * The thread «what can I play over this chord?». Texts are valid for every ground, key and zone, so
 * they name degrees and not notes.
 */
export type LayerLesson = {
  title: string;
  have: string;
  add: string;
  change: string;
  theory: string;
  question: string;
  answer: string;
  /** What to do in each stage. */
  tasks: [string, string, string, string];
  /** Game for improvising with the notes of the layer and no others. */
  play: string;
  exercises: [Exercise, Exercise, Exercise, Exercise];
};
const written = (size: Size, title: string, intention: string, music: string): Exercise => ({
  kind: "written",
  size,
  title,
  intention,
  music,
});
const walk = (title: string, intention: string, rhythm: string, up = true): Exercise => ({
  kind: "walk",
  size: 3,
  title,
  intention,
  rhythm,
  up,
});

export const layerLessons: LayerLesson[] = [
  {
    title: "La fundamental: tu primera nota",
    have: "El nombre de cada acorde.",
    add: "Una nota: la fundamental, la que le da nombre.",
    change: "La melodía se mueve cuando se mueve la armonía. Ya se oye la progresión.",
    theory:
      "Antes de buscar escalas hay una pregunta más simple: ¿qué nota sé seguro que pertenece a este acorde? La que le da nombre. No depende de que sea mayor, menor o dominante. Empiezas solo con ella, en las tres cuerdas agudas y sin mover la mano de una zona de cinco trastes. Es poco a propósito: así puedes escuchar cómo cae sobre cada acorde y ocuparte del sonido.",
    question: "¿Por qué la fundamental sirve aunque no sepas si el acorde es mayor o menor?",
    answer:
      "Porque la comparten los dos. Lo que los distingue es la tercera, que llega en la siguiente capa.",
    tasks: [
      "Toca una nota por acorde y déjala sonar entera. Di el nombre del acorde justo antes de cambiar.",
      "Dos ataques iguales por compás. Busca que el segundo suene tan claro como el primero.",
      "Cuenta dos tiempos en silencio y entra en el tercero. El silencio también se toca.",
      "Cambia de zona y repite. La nota es la misma; el dedo y el timbre, no.",
    ],
    play: "Solo la fundamental de cada acorde. Cambia una cosa en cada vuelta: volumen, duración o vibrato.",
    exercises: [
      written(1, "Una nota larga por acorde", "Cada acorde, su nota. Escucha cómo encaja.", "1:w"),
      written(1, "Dos apoyos por compás", "La misma nota, en el primer y el tercer tiempo.", "1:h 3"),
      written(1, "Entrar en el tercer tiempo", "El acorde suena antes y tú contestas.", "r:h 1"),
      written(1, "Un pulso estable", "Cuatro negras iguales. Lo difícil es que no se aceleren.", "1:q 3 5 3"),
    ],
  },
  {
    title: "Una nota, muchos ritmos",
    have: "La fundamental de cada acorde en una zona.",
    add: "Ninguna nota. Sumas ritmo, anticipación y retraso.",
    change: "Con las mismas notas aparece una frase.",
    theory:
      "Si una sola nota aburre, falta ritmo, no armonía. Prueba a tomar el ritmo de una canción que conozcas y tócalo con la fundamental. Hay además dos recursos que no piden notas nuevas. Anticipar es tocar la nota del acorde siguiente un poco antes de que llegue. Retrasar es quedarte en la del acorde anterior cuando ya ha cambiado. Durante ese instante la nota roza el acorde, y al coincidir de nuevo se oye una resolución.",
    question:
      "Si anticipas la fundamental del acorde siguiente, ¿es un error mientras suena el acorde actual?",
    answer:
      "No. El oído la entiende como la llegada del acorde que viene. Funciona si sabes en qué compás estás.",
    tasks: [
      "Canta el ritmo sin guitarra. Después tócalo.",
      "El motivo ocupa dos compases. Repítelo igual sobre los dos siguientes: cambian las notas, no el ritmo.",
      "La última nota de cada compás ya es del acorde siguiente. Escucha cómo tira hacia delante.",
      "Aquí el acorde cambia y tú llegas un tiempo tarde. Exagera la espera.",
    ],
    play: "Toca el ritmo de una canción que conozcas con una sola nota por acorde. Anticipa un cambio en cada vuelta.",
    exercises: [
      written(1, "Ritmo con silencios", "Una nota y un hueco que respira.", "1:q. 3:e r:q 5"),
      written(
        1,
        "Motivo de dos compases",
        "Primero se mueve, después se apoya.",
        "1:e 1 r 3 r 3 5:q; 1:q. 3:e 1:h",
      ),
      written(
        1,
        "Anticipar el cambio",
        "El final del compás ya pertenece al siguiente acorde.",
        "1:q 3 r 1>",
      ),
      written(1, "Retrasar el cambio", "El acorde se fue y la nota se queda un tiempo más.", "1<:q 1:h 3:q"),
    ],
  },
  {
    title: "La tercera: mayor o menor",
    have: "La fundamental y el ritmo.",
    add: "La tercera de cada acorde.",
    change: "Ya se oye si el acorde es mayor o menor, aunque nadie más toque.",
    theory:
      "La tercera decide el color. A cuatro semitonos de la fundamental el acorde es mayor; a tres, menor. Con dos notas ya defines casi cualquier acorde. Fíjate en que a veces la tercera queda por debajo de la fundamental: en una melodía no importa cuál sea la más grave, importa que sean esas dos. En la siguiente lección usarás esa diferencia.",
    question: "¿Cuántos semitonos separan la fundamental de la tercera en un acorde mayor y en uno menor?",
    answer: "Cuatro en el mayor y tres en el menor. Un solo traste cambia el color.",
    tasks: [
      "Toca la fundamental y canta la tercera antes de pulsarla.",
      "Solo terceras. Si la armonía se reconoce sin la fundamental, están haciendo su trabajo.",
      "El silencio separa las dos notas. Deja que el acorde suene en medio.",
      "Cambia la progresión a menor y repite. Busca qué terceras se han movido.",
    ],
    play: "Fundamental y tercera. Termina cada vuelta en una tercera y escucha cuánto dice del acorde.",
    exercises: [
      written(2, "Fundamental y tercera", "Primero el nombre, después el color.", "1:h 3"),
      written(2, "Solo terceras", "Una nota por acorde, y ya no es la obvia.", "3:w"),
      written(2, "Dos notas con silencio", "La tercera llega después del hueco.", "1:e 3 r:q 3:q. 1:e"),
      written(2, "La tercera se apoya", "La tercera ocupa el tiempo fuerte y dura más.", "3:h 1:q 3"),
    ],
  },
  {
    title: "Pregunta y respuesta",
    have: "Fundamental y tercera.",
    add: "Dirección: subir pregunta, bajar responde.",
    change: "Dos notas empiezan a conversar.",
    theory:
      "Al hablar, la voz suele subir en una pregunta y bajar en la respuesta. En una melodía pasa algo parecido. Aquí no pienses en si tocas fundamental o tercera: piensa en grave y aguda. Según el acorde y la zona, la más aguda será una u otra, y la frase seguirá funcionando. El último ejemplo deja compases vacíos: ahí respondes tú.",
    question: "En una pregunta que sube, ¿importa si termina en la fundamental o en la tercera?",
    answer: "Para la dirección, no. Sí cambia el reposo: la fundamental cierra más que la tercera.",
    tasks: [
      "Di «¿sí?» y «sí» en voz alta, y después tócalo con la misma entonación.",
      "La respuesta usa el mismo ritmo que la pregunta. Por eso se oyen unidas.",
      "Dos preguntas y una respuesta más larga. No te precipites en el tercer compás.",
      "Toca la pregunta y responde en el compás vacío. Con dos notas basta.",
    ],
    play: "Un compás sube y el siguiente baja. Usa solo fundamental y tercera, y deja un silencio entre frases.",
    exercises: [
      written(2, "Subir y bajar", "Un compás pregunta y el siguiente contesta.", "a:h c; c:h a"),
      written(
        2,
        "El mismo ritmo al contestar",
        "Cambia la dirección y se mantiene el ritmo.",
        "r:e a a:q c:h; r:e c c:q a:h",
      ),
      written(
        2,
        "Dos preguntas, una respuesta",
        "La respuesta llega más tarde y pesa más.",
        "a:e a c:q r:h; a:e a c:q r:h; c:q. a:e c:q a; a:h r",
      ),
      written(2, "Responde tú", "Un compás suena y el otro es tuyo.", "a:q c:e a c:h; r:w"),
    ],
  },
  {
    title: "La quinta completa la tríada",
    have: "Fundamental, tercera y la idea de dirección.",
    add: "La quinta. Con ella tienes la tríada.",
    change: "El acorde entero cabe en la melodía.",
    theory:
      "La quinta añade cuerpo más que color: es casi siempre la misma, a siete semitonos. Solo en el acorde m7♭5 baja un semitono, y ahí sí se nota. Con tres notas ya puedes dibujar el acorde completo, saltar o rodear. La séptima existe y la base la está tocando, pero todavía no hace falta que la toques tú.",
    question: "¿En cuál de las tres progresiones aparece una quinta distinta, y sobre qué acorde?",
    answer: "En el ii–V–i menor, sobre el primer acorde. Su quinta es disminuida y está a seis semitonos.",
    tasks: [
      "Nombra cada nota por su función mientras suena: uno, tres, cinco.",
      "Solo quintas. Compara con «Solo terceras»: suenan firmes, pero dicen menos del acorde.",
      "Arpegio en corcheas. Baja el tempo hasta que todas duren lo mismo.",
      "Empieza a contratiempo. Marca el primer tiempo con el pie.",
    ],
    play: "Las tres notas de la tríada. Empieza cada frase en una distinta de la anterior.",
    exercises: [
      written(3, "Una nota detrás de otra", "Nombre, color y cuerpo.", "1:q 3 5:h"),
      written(3, "Solo quintas", "La nota más estable después de la fundamental.", "5:w"),
      written(3, "Arpegio en corcheas", "Recorre las tres notas, vuelve y descansa.", "1:e 3 5 3 1:h"),
      written(3, "Tríada a contratiempo", "El silencio del principio empuja la frase.", "r:e 1 3 5 r:q 3"),
    ],
  },
  {
    title: "Enlazar sin saltar",
    have: "La tríada de cada acorde en tu zona.",
    add: "El camino más corto entre una y la siguiente.",
    change: "Dejas de oír acordes sueltos y oyes una línea.",
    theory:
      "Si empiezas cada acorde por su fundamental, la melodía salta en cada cambio. Haz lo contrario: sigue en la dirección que llevabas y, cuando cambie el acorde, toca la nota más próxima de la tríada nueva. Al llegar al borde de la zona, das la vuelta. Es un ejercicio mecánico, y su premio es que la mano aprende dónde está la nota siguiente sin pensarla.",
    question: "Cuando cambia el acorde, ¿en qué nota conviene entrar?",
    answer: "En la más cercana según la dirección que llevas, sea fundamental, tercera o quinta.",
    tasks: [
      "Muy lento. Antes de cada barra, busca con la vista la nota siguiente.",
      "Ahora empieza bajando. Son los mismos acordes y otros enlaces.",
      "El ritmo ya no es uniforme. La nota larga cae sobre el acorde nuevo.",
      "En corcheas. Si una nota se pierde, baja el tempo en lugar de saltártela.",
    ],
    play: "Cambia de acorde sin saltar más de tres trastes. Cuando dudes, quédate en la nota y espera.",
    exercises: [
      walk("Subir hasta el borde y volver", "Una dirección, hasta que se acaba la zona.", "1:q 1 1 1"),
      walk("Empezar bajando", "El mismo terreno visto desde arriba.", "1:q 1 1 1", false),
      walk("Enlazar con ritmo", "La nota larga señala cada llegada.", "1:q. 1:e 1:q 1"),
      walk("Enlazar en corcheas", "Más notas, el mismo mapa.", "1:e 1 1 1 1 1 1 1"),
    ],
  },
  {
    title: "El hilo conductor",
    have: "La tríada y los enlaces cercanos.",
    add: "Una decisión: qué nota de cada acorde sostiene la frase.",
    change: "La melodía tiene un esqueleto que se recuerda.",
    theory:
      "Debajo de muchas melodías hay una línea lenta: una nota por acorde que se mueve poco. Elígela primero y adorna después. Los adornos son notas breves que llevan a la siguiente nota del hilo. Pueden ser de la tríada o vecinas de la escala. Estas últimas están fuera de tu capa, y suenan bien porque son cortas y llegan a una nota elegida. Usa los selectores para cambiar el hilo y oír el resultado.",
    question: "¿Por qué una nota ajena a la tríada puede funcionar como adorno?",
    answer: "Porque dura poco y resuelve en una nota del hilo. El oído recuerda la llegada.",
    tasks: [
      "Canta el hilo con una sola sílaba, sin adornos. Debe sostenerse solo.",
      "Dos notas de la tríada llevan a cada llegada. El hilo sigue siendo lo más largo.",
      "Las mismas llegadas con notas vecinas de la escala. Compara cuál empuja más.",
      "Cambia el hilo: elige la tercera en un acorde y la quinta en otro. Quédate con el que cantarías.",
    ],
    play: "Decide el hilo antes de empezar. En cada vuelta, adorna solo una de las llegadas.",
    exercises: [
      {
        kind: "thread",
        size: 3,
        title: "Solo el hilo",
        intention: "Una nota por acorde, la más cercana a la anterior.",
        ornament: "none",
      },
      {
        kind: "thread",
        size: 3,
        title: "Adornos de la tríada",
        intention: "Dos notas breves conducen a cada llegada.",
        ornament: "chord",
      },
      {
        kind: "thread",
        size: 3,
        title: "Adornos de la escala",
        intention: "Las llegadas no cambian. Ahora el camino va por grados vecinos.",
        ornament: "scale",
      },
      {
        kind: "thread",
        size: 3,
        title: "Tu propio hilo",
        intention: "Elige una nota para cada acorde y escucha cómo cambia la frase.",
        ornament: "scale",
        thread: [1, 1, 2, 0],
      },
    ],
  },
  {
    title: "Parada: ¿lo oyes antes de tocarlo?",
    have: "Tres capas: fundamental, tercera y quinta.",
    add: "Nada. Esta lección es para comprobar.",
    change: "Pasas de saber dónde están las notas a saber cómo suenan.",
    theory:
      "Conocer un recurso y disponer de él son cosas distintas. La prueba es sencilla: cántalo antes de tocarlo. Vas a encontrar la misma frase con una, dos y tres notas por acorde. Si en alguna capa tienes que buscar la nota con los ojos, vuelve a ella. No es un retroceso: ensanchar la base es lo que permite subir.",
    question: "¿En qué capa dejas de poder cantar la nota antes de tocarla?",
    answer:
      "No hay una respuesta correcta. Esa capa es tu próximo rato de práctica, en la misma progresión y en otra zona.",
    tasks: [
      "Canta la frase entera antes de darle a reproducir.",
      "Misma frase, una nota más. Canta solo las que han cambiado.",
      "Las tres capas juntas. Cambia de capa arriba y compara con lo que imaginabas.",
      "Dos compases suenan y dos son tuyos. Imagina la respuesta durante la pregunta.",
    ],
    play: "Canta cada frase y tócala después. Si no la puedes cantar, hazla más corta.",
    exercises: [
      written(1, "La frase con una nota", "Solo quedan el ritmo y la armonía.", "1:q. 3:e 5:q 3; 5:q 3 1:h"),
      written(2, "La frase con dos notas", "Aparece el color.", "1:q. 3:e 5:q 3; 5:q 3 1:h"),
      written(3, "La frase con tres notas", "La frase completa.", "1:q. 3:e 5:q 3; 5:q 3 1:h"),
      written(
        3,
        "Dos compases para ti",
        "Escucha dos y contesta dos.",
        "1:q. 3:e 5:q 3; 5:q 3 1:h; r:w; r:w",
      ),
    ],
  },
];

export const layerUnits: Unit[] = layerLessons.map((l) => ({
  title: l.title,
  theory: l.theory,
  question: l.question,
  answer: l.answer,
  challenge: l.play,
  discover: l.tasks[0],
  practice: l.tasks[1],
  application: l.tasks[3],
  examples: l.exercises.map((x) => layerExample(x, { ground: "blues", zone: 2, size: x.size, delta: 0 })),
}));
