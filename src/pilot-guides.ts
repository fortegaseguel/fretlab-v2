interface PilotStage {
  id: string;
  title: string;
  concept: string;
  tasks: string[];
  check: string;
  minutes: number;
  melody?: boolean;
}

export const thirds: PilotStage[] = [
  {
    id: "21",
    title: "Escuchar antes de tocar",
    concept:
      "Antes de los nombres, el sonido. Vas a oír una tercera, una pareja de notas cercana y dulce. Si le das la vuelta, la de abajo arriba, aparece una sexta: más abierta, pero de la misma familia. Juntas completan una octava.",
    tasks: [
      "Escucha la primera pareja y canta la nota de arriba.",
      "Haz lo mismo con la sexta. Nota cuánto se abre.",
      "Ahora tócalas tú, sin prisa, buscando ese mismo sonido.",
    ],
    check: "¿Puedes cantar las dos notas antes de tocarlas?",
    minutes: 4,
  },
  {
    id: "22",
    title: "Reconocer la forma",
    concept:
      "Las sextas son terceras dadas la vuelta. En cada pareja de cuerdas solo hay dos formas que aprender: una para la sexta mayor y otra, un traste más cerrada, para la menor. Si cambias de cuerdas el dibujo también cambia, pero el sonido te avisa de cuál toca. Entre las dos notas suele quedar una cuerda que no suena. Apágala y oirás la pareja limpia.",
    tasks: [
      "Toca la primera pareja y roza la cuerda de en medio para que no suene.",
      "Sube por las cuatro y fíjate en cuándo cambia la forma.",
      "Busca esas mismas notas en otras cuerdas o en otra región.",
    ],
    check: "¿Cuántos trastes separan la forma mayor de la menor?",
    minutes: 5,
  },
  {
    id: "34",
    title: "Construir una segunda voz",
    concept:
      "Acompañar una melodía es más sencillo de lo que parece: por cada nota, toca otra de la misma escala a distancia de tercera. Unas saldrán mayores y otras menores. No lo corrijas, es la escala la que lo decide y por eso suena natural.",
    tasks: [
      "Toca solo la voz de arriba. Es tu melodía.",
      "Toca solo la de abajo. También se puede cantar.",
      "Júntalas y, en Analizar, cambia a sextas. ¿Con cuál te quedas?",
    ],
    check: "¿Hay la misma distancia entre las dos voces durante toda la frase?",
    minutes: 5,
    melody: true,
  },
  {
    id: "23",
    title: "Conectar oído y mástil",
    concept:
      "Una tercera en los graves y otra en los agudos son la misma distancia con distinta voz. Como cuando reconoces a alguien aunque hable más bajo. Entrenar esto te permite buscar sonidos en el mástil en vez de buscar trastes.",
    tasks: [
      "Escucha las dos versiones con los ojos cerrados.",
      "Canta la pareja grave y tócala en el registro agudo.",
      "Elige otro sitio del mástil y encuéntrala ahí también.",
    ],
    check: "¿Puedes encontrar la pareja sin mirar las marcas?",
    minutes: 4,
  },
  {
    id: "38",
    title: "Armonizar una melodía",
    concept:
      "Una segunda voz puede ir por debajo, como un apoyo, o por encima, como un eco. Debajo, la melodía manda sola. Encima, hay que tocarla más suave para que no le quite el sitio. Aquí el motivo vuelve con otro color y tú decides cómo acompañarlo.",
    tasks: [
      "Toca el motivo solo y apréndelo.",
      "Añade la segunda voz un poco más suave.",
      "En Analizar, prueba terceras y sextas y elige una para cada mitad.",
    ],
    check: "¿En qué momento se oye mejor la melodía?",
    minutes: 5,
    melody: true,
  },
  {
    id: "19",
    title: "Resolver con dos voces",
    concept:
      "Dos notas bastan para oír una resolución. En el dominante hay una que quiere subir a la tónica y otra que quiere bajar a la tercera del acorde de llegada. Cada una va por su lado y las dos llegan a la vez. Es uno de los gestos más bonitos de la armonía.",
    tasks: [
      "Escucha la tensión y la llegada.",
      "Canta la voz que sube. Después, la que baja.",
      "Toca las dos y deja sonar el final.",
    ],
    check: "¿Puedes cantar la llegada antes de que suene?",
    minutes: 5,
  },
  {
    id: "35",
    title: "Elegir intervalos según el acorde",
    concept:
      "Una segunda voz que va siempre a la misma distancia a veces choca con el acorde. No es un error: es una tensión, y puedes usarla o resolverla. Aquí una cuarta roza y después se calma en una tercera. Cuando algo te suene raro, mueve la voz de abajo un paso y escucha.",
    tasks: [
      "Escucha con la base y localiza el roce.",
      "Espera ahí un momento antes de resolver.",
      "En Analizar, prueba «Intervalos combinados» y busca dónde descansa.",
    ],
    check: "¿Qué nota se movió para que todo encajara?",
    minutes: 5,
    melody: true,
  },
  {
    id: "36",
    title: "Melodía con bajo y voz interna",
    concept:
      "Puedes tocar la melodía y su acompañamiento a la vez. El secreto es no llenar demasiado: la melodía va arriba, siempre clara, y el bajo aparece solo cuando cambia el acorde. Entre los dos, una voz más completa el color. A esto se le llama chord melody.",
    tasks: [
      "Toca solo la melodía, un poco más fuerte.",
      "Añade el bajo en el primer pulso y nada más.",
      "Cuando salga solo, pon la voz de en medio.",
    ],
    check: "¿Se sigue reconociendo la melodía cuando suena el acorde?",
    minutes: 6,
    melody: true,
  },
  {
    id: "37",
    title: "Repertorio a dos voces",
    concept:
      "Ya tienes lo necesario para arreglar una canción. La ventaja de una melodía conocida es que el oído te avisa: si la segunda voz ayuda, sonríes; si estorba, lo notas al momento. Fíate de esa sensación y prueba otra cosa.",
    tasks: [
      "Toca la canción sola hasta que cante.",
      "Añade la segunda voz en las notas largas.",
      "Decide dónde la quitas. Callar también es arreglar.",
    ],
    check: "¿En qué frase ayuda más la segunda voz?",
    minutes: 6,
    melody: true,
  },
];

export const triads: PilotStage[] = [
  {
    id: "triadas-1",
    title: "Sonoridad",
    concept:
      "Tres notas hacen un acorde: fundamental, tercera y quinta. Si mueves la tercera, pasa de abierto a recogido. Si mueves la quinta, aparece la tensión del disminuido o el suspenso del aumentado. Antes de aprender los nombres, quédate con cómo te hace sentir cada uno.",
    tasks: [
      "Escucha los cuatro y ponles una palabra tuya.",
      "Canta la tercera de cada uno antes de tocar.",
      "Tócalos en otro orden y reconoce tu palabra.",
    ],
    check: "¿Qué dedo cambia el acorde de mayor a menor?",
    minutes: 4,
  },
  {
    id: "triadas-4",
    title: "Mástil e inversiones",
    concept:
      "No hace falta que la fundamental esté siempre abajo. Si abajo está la tercera, es la primera inversión; si está la quinta, la segunda. El acorde no cambia de nombre, pero sí de postura, como una persona sentada o de pie. Y te ahorra muchos viajes por el mástil.",
    tasks: [
      "Toca las formas y canta la nota más grave de cada una.",
      "Di en voz alta si abajo está la fundamental, la tercera o la quinta.",
      "Cambia de cuerdas y busca las tres formas otra vez.",
    ],
    check: "¿Siguen siendo las mismas tres notas cuando cambias de forma?",
    minutes: 5,
  },
  {
    id: "32",
    title: "Armonizar una escala",
    concept:
      "Si pones una tríada sobre cada nota de la escala, sin salirte de ella, aparece una familia de siete acordes. Tres son mayores, tres menores y uno disminuido. No hay que elegirlos: salen solos. Miles de canciones usan cuatro de ellos.",
    tasks: [
      "Sube por los siete y di «mayor» o «menor» antes de mirar.",
      "Párate en el que suena inestable. ¿Adónde quiere ir?",
      "Elige tres que te gusten y tócalos en bucle.",
    ],
    check: "¿Qué nota de la escala produce el acorde disminuido?",
    minutes: 5,
  },
  {
    id: "28",
    title: "Oído",
    concept:
      "Cuando oyes un acorde hay dos preguntas distintas. ¿Qué color tiene? ¿Qué nota tiene abajo? Si las contestas de una en una, reconocer acordes deja de ser una adivinanza.",
    tasks: [
      "Escucha solo el bajo y cántalo.",
      "Escucha otra vez y decide el color.",
      "Toca lo que crees haber oído y compara.",
    ],
    check: "¿Puedes decir el color y el bajo por separado?",
    minutes: 4,
  },
  {
    id: "triadas-16",
    title: "Frases",
    concept:
      "Un acorde no está obligado a acompañar. Puedes convertirlo en frase de dos maneras. En bloque: mueve la voz de arriba, dale ritmo y el oído seguirá esa nota. O de una en una: toca la tríada suelta, en el orden que quieras, y enlázala con una nota vecina. El ejemplo hace lo primero y el estudio, lo segundo.",
    tasks: [
      "Canta la voz aguda de principio a fin.",
      "Toca los bloques y haz que esa voz sobresalga.",
      "Cambia el ritmo sin cambiar las formas.",
    ],
    check: "¿Qué nota hace que sientas que la frase ha llegado?",
    minutes: 4,
    melody: true,
  },
  {
    id: "18",
    title: "Resolución y conducción",
    concept:
      "Cuando pases de un acorde a otro, busca primero lo que no cambia. Casi siempre hay una nota que puede quedarse. Las demás se mueven un paso y el cambio suena suave. Tu mano lo agradece tanto como tu oído.",
    tasks: [
      "Encuentra la nota que se queda y no levantes ese dedo.",
      "Toca solo una de las voces que se mueven.",
      "Toca los acordes completos y sigue esa voz con el oído.",
    ],
    check: "¿Qué voz se ha movido menos? ¿Cuál te dice que has llegado?",
    minutes: 5,
  },
  {
    id: "triadas-8",
    title: "Progresiones",
    concept:
      "Aquí juntas varios enlaces seguidos. Al elegir bien las inversiones, el bajo no salta: hace un camino hacia la tónica. La progresión empieza a sonar pensada, aunque uses los acordes de siempre. En el estudio esa economía trabaja para el ritmo: como la mano izquierda casi no viaja, la derecha puede tocar funk sin parar.",
    tasks: [
      "Canta el bajo de toda la progresión.",
      "Toca los acordes sin perder ese camino.",
      "Cámbialos de tonalidad y búscalo otra vez.",
    ],
    check: "¿En qué cambio se mueve menos tu mano?",
    minutes: 5,
  },
  {
    id: "triadas-17",
    title: "Chord melody",
    concept:
      "La melodía va arriba y el acorde la sostiene desde abajo. Para que se entienda, no los toques siempre a la vez: deja respirar a la melodía y pon la tríada en los apoyos. Piensa en alguien que canta y se acompaña.",
    tasks: [
      "Toca la melodía sola.",
      "Añade la tríada solo en el primer tiempo.",
      "Escucha si la melodía sigue delante. Si no, suaviza el resto.",
    ],
    check: "¿Puedes tocar la melodía más fuerte que el acompañamiento?",
    minutes: 5,
    melody: true,
  },
  {
    id: "triadas-18",
    title: "Canciones a tres voces",
    concept:
      "Una canción conocida con tres voces ya es un arreglo tuyo. No pongas un acorde en cada nota, elige dónde hace falta. El oído completa lo que falta, y la canción sigue teniendo aire.",
    tasks: [
      "Toca la canción sola y marca las notas largas.",
      "Pon una tríada debajo de cada una.",
      "Quita un acorde y escucha si la canción lo echa de menos.",
    ],
    check: "¿Dónde hace falta el acorde y dónde sobra?",
    minutes: 6,
    melody: true,
  },
];

export function pilotGuide(id: string) {
  for (const [label, stages] of [
    ["Terceras y sextas", thirds],
    ["Tríadas", triads],
  ] as const) {
    const index = stages.findIndex((stage) => stage.id === id);
    if (index >= 0) return { label, stages, index, stage: stages[index] };
  }
}

const thirdsPerspectives = [
  ["sonoridad", "Sonoridad", "21"],
  ["mastil", "Mástil", "22"],
  ["escalas", "Escalas", "34"],
  ["frases", "Frases", "38"],
  ["resolucion", "Resolución", "19"],
  ["oido", "Oído", "23"],
  ["progresiones", "Progresiones", "35"],
  ["canciones", "Canciones a dos voces", "37"],
  ["chord-melody", "Chord melody", "36"],
] as const;

export const thirdsLab = thirdsPerspectives.map(([slug, label, id]) => ({
  slug,
  label,
  id,
  href: "#playground/terceras/" + slug,
}));
