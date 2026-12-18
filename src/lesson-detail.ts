export interface Exercise {
  name: string;
  description: string;
  notes: number[][];
  step: number;
  answer: string;
  choices: string[];
  theory: string;
  task: string;
  experiment: string;
}
export const exercises: Record<string, Exercise[]> = {
  thirds: [
    {
      name: "Frase ascendente y descendente",
      description: "Compara terceras y sextas sobre una misma melodía.",
      notes: [52, 55, 57, 59, 60, 59, 57, 55, 52].map((n) => [n]),
      step: 480,
      answer: "Seis grados contando ambos extremos",
      choices: ["Seis semitonos", "Seis grados contando ambos extremos", "Seis cuerdas"],
      theory:
        "Una sexta diatónica abarca seis nombres de nota, pero contiene ocho o nueve semitonos. En guitarra, saltar una cuerda puede reducir drásticamente la extensión de la mano.",
      task: "Toca cada pareja con dos dedos, evitando desplazar la muñeca si ambas notas caben en la misma posición.",
      experiment:
        "Alterna terceras y sextas; compara el registro, la distancia entre trastes y las cuerdas omitidas.",
    },
    {
      name: "Sextas paralelas en pares",
      description: "Movimiento conjunto sobre grados contiguos.",
      notes: [55, 57, 59, 60, 62, 60, 59, 57, 55].map((n) => [n]),
      step: 480,
      answer: "Priorizar trastes cercanos",
      choices: [
        "Priorizar cuerdas adyacentes siempre",
        "Priorizar trastes cercanos",
        "Mover toda la mano en cada ataque",
      ],
      theory:
        "Las sextas pueden realizarse sobre cuerdas no adyacentes. El salto de cuerda lo resuelve la mano derecha; la izquierda conserva una posición compacta.",
      task: "Pulsa con pulgar e índice o con púa y dedo medio. Silencia la cuerda intermedia.",
      experiment: "Desactiva las cuerdas al aire y prueba regiones 3–8 y 5–10.",
    },
    {
      name: "Motivo y respuesta",
      description: "Usa un motivo breve y repítelo en otro registro de la escala.",
      notes: [52, 55, 57, 55, 57, 59, 60, 59, 55, 52].map((n) => [n]),
      step: 240,
      answer: "Mantener el contorno melódico",
      choices: [
        "Cambiar todas las notas al azar",
        "Mantener el contorno melódico",
        "Tocar siempre en una sola cuerda",
      ],
      theory:
        "La repetición transformada conserva identidad melódica. La armonización añade una segunda voz sin borrar el motivo.",
      task: "Repite la frase a tempo lento y luego solo la segunda voz.",
      experiment: "Transpón el motivo a otra tonalidad y guarda una versión.",
    },
  ],
  triads: [
    {
      name: "Mayor: tres inversiones",
      description: "Do mayor con Do, Mi y Sol en el bajo.",
      notes: [
        [48, 52, 55],
        [52, 55, 60],
        [55, 60, 64],
      ],
      step: 960,
      answer: "La nota más grave",
      choices: ["La nota más aguda", "La nota más grave", "El número de cuerdas"],
      theory:
        "La inversión depende del bajo: fundamental, tercera o quinta. Las tres disposiciones contienen las mismas clases de altura.",
      task: "Identifica el bajo antes de tocar cada tríada.",
      experiment: "Transpón conservando la calidad del acorde.",
    },
    {
      name: "Menor: tres inversiones",
      description: "Compara la tercera menor con la mayor.",
      notes: [
        [48, 51, 55],
        [51, 55, 60],
        [55, 60, 63],
      ],
      step: 960,
      answer: "La tercera baja un semitono",
      choices: ["La quinta baja un tono", "La tercera baja un semitono", "El bajo desaparece"],
      theory:
        "Una tríada menor tiene tercera menor y quinta justa. El cambio de un semitono altera su carácter sin cambiar la fundamental.",
      task: "Escucha el bajo y canta la tercera.",
      experiment: "Compara las posiciones de las tríadas mayores y menores.",
    },
    {
      name: "Tríadas en una región",
      description: "Repite las inversiones buscando continuidad.",
      notes: [
        [55, 60, 64],
        [60, 64, 67],
        [64, 67, 72],
        [60, 64, 67],
      ],
      step: 960,
      answer: "Reducir desplazamiento",
      choices: ["Reducir desplazamiento", "Abrir siempre cuatro trastes", "Evitar toda inversión"],
      theory:
        "La inversión es también un recurso de digitación: puede evitar un salto de registro o de mano.",
      task: "Prueba una región de seis trastes y mantén los dedos cerca del diapasón.",
      experiment: "Compara diferentes regiones; si una no admite el material, amplía el rango.",
    },
  ],
  voice: [
    {
      name: "I–IV–V–I",
      description: "Cadencia con inversiones cercanas.",
      notes: [
        [48, 52, 55],
        [48, 53, 57],
        [47, 50, 55],
        [48, 52, 55],
      ],
      step: 960,
      answer: "Conservar notas comunes",
      choices: [
        "Conservar notas comunes",
        "Mover todas las voces en paralelo",
        "Duplicar todas las fundamentales",
      ],
      theory:
        "La conducción de voces busca continuidad independiente de cada línea. Una nota común puede permanecer mientras las demás se desplazan.",
      task: "Escucha la voz grave y luego la superior. Localiza las notas comunes.",
      experiment: "Compara el resultado con acordes en estado fundamental.",
    },
    {
      name: "II–V–I",
      description: "Cadencia con resolución hacia Do mayor.",
      notes: [
        [50, 53, 57],
        [47, 50, 55],
        [48, 52, 55],
      ],
      step: 960,
      answer: "Si asciende a Do",
      choices: ["Si asciende a Do", "Sol asciende a Si", "Do desciende a Fa"],
      theory:
        "La sensible Si tiende a Do; la resolución por semitono es un recurso central de la armonía tonal.",
      task: "Canta Si–Do y toca la cadencia manteniendo Sol cuando sea posible.",
      experiment: "Aísla la voz superior en FretJam y escucha su independencia.",
    },
    {
      name: "Comparar disposiciones",
      description: "La misma función armónica con otra distribución.",
      notes: [
        [48, 52, 55],
        [53, 57, 60],
        [55, 59, 62],
        [60, 64, 67],
      ],
      step: 960,
      answer: "Las voces recorren más distancia",
      choices: [
        "Las voces recorren más distancia",
        "Los acordes cambian de calidad",
        "Desaparece la tonalidad",
      ],
      theory: "La función armónica puede mantenerse aunque aumente la distancia recorrida por las voces.",
      task: "Contrasta este ejemplo con I–IV–V–I.",
      experiment: "Evalúa qué versión es más cómoda y cuál comunica mejor la intención.",
    },
  ],
  pent: [
    {
      name: "Mapa pentatónico",
      description: "La menor pentatónica ascendente y descendente.",
      notes: [57, 60, 62, 64, 67, 69, 67, 64, 62, 60, 57].map((n) => [n]),
      step: 240,
      answer: "La, Do, Re, Mi, Sol",
      choices: ["La, Do, Re, Mi, Sol", "La, Si, Do, Re, Mi", "La, Do, Mi, Fa, Sol"],
      theory:
        "La pentatónica menor contiene 1, ♭3, 4, 5 y ♭7. Sus saltos característicos permiten crear frases sin recorrer toda la escala mayor.",
      task: "Toca con digitación alternada, sin levantar demasiado los dedos.",
      experiment: "Restringe el rango a una región y busca la misma frase en otra posición.",
    },
    {
      name: "Pregunta y respuesta",
      description: "Motivos con pausas implícitas entre ideas.",
      notes: [57, 60, 62, 60, 57, 64, 67, 64, 62, 57].map((n) => [n]),
      step: 480,
      answer: "El motivo puede repetirse con variación",
      choices: [
        "Cada nota debe ser distinta",
        "El motivo puede repetirse con variación",
        "Una frase requiere siete notas",
      ],
      theory:
        "Una frase musical se organiza por motivos, dirección y resolución, no solo por el orden de una escala.",
      task: "Toca los primeros cinco ataques como pregunta y los siguientes como respuesta.",
      experiment: "Cambia el tempo y canta la respuesta antes de tocarla.",
    },
    {
      name: "Resolución a la tónica",
      description: "Tres aproximaciones a La.",
      notes: [60, 62, 64, 62, 60, 57, 67, 64, 62, 57].map((n) => [n]),
      step: 240,
      answer: "La",
      choices: ["Do", "Sol", "La"],
      theory: "La tónica actúa como punto de estabilidad. Resolver en ella da cierre a una idea melódica.",
      task: "Acentúa cada llegada a La y deja respirar la última nota.",
      experiment: "Transpón a otra tonalidad y comprueba dónde queda la nueva tónica.",
    },
  ],
};
