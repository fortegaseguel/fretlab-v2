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
    id: '21',
    title: 'Escuchar antes de tocar',
    concept: 'Una tercera y su sexta complementaria suman una octava.',
    tasks: [
      'Escoge una familia en el desafío auditivo.',
      'Escucha sin mirar el mástil y canta la segunda nota.',
      'Repite tras revelar la digitación.',
    ],
    check: '¿Puedes cantar y localizar ambos extremos del intervalo?',
    minutes: 4,
  },
  {
    id: '22',
    title: 'Reconocer la forma',
    concept:
      'Una distancia sonora puede aparecer en más de una posición. Entre Sol y Si cambia la distancia de afinación al aire.',
    tasks: [
      'Toca la tercera de la demostración.',
      'Cambia el grupo activo desde el mástil y busca otra posición.',
      'Escucha una sexta antes de volver a la tercera.',
    ],
    check: '¿Qué cambió en la posición y qué se conservó en el sonido?',
    minutes: 5,
  },
  {
    id: '34',
    title: 'Construir una segunda voz',
    concept:
      'La tercera diatónica salta dos grados de la escala. La sexta salta cinco.',
    tasks: [
      'Abre Armonizar una melodía y escucha la melodía aislada.',
      'Escucha la segunda voz por sí sola.',
      'Escucha ambas y cambia la distancia de terceras a sextas.',
    ],
    check: '¿La distancia en semitonos es igual en toda la frase?',
    minutes: 5,
    melody: true,
  },
  {
    id: '23',
    title: 'Conectar oído y mástil',
    concept:
      'El registro puede cambiar aun cuando se conserve la cualidad del intervalo.',
    tasks: [
      'Usa una sola familia en el desafío auditivo.',
      'Responde de oído y después toca la posición revelada.',
      'Alterna el orden grave–agudo y vuelve a escuchar.',
    ],
    check: '¿Puedes reproducir la pareja sin mirar las marcas?',
    minutes: 4,
  },
  {
    id: '38',
    title: 'Armonizar una melodía',
    concept:
      'Una segunda voz puede permanecer por encima o por debajo de la melodía.',
    tasks: [
      'Compara segunda voz superior e inferior.',
      'Activa la base MIDI y escucha los puntos de reposo.',
      'Compara ataque en bloque y arpegio.',
    ],
    check: '¿En qué frase se distingue mejor la voz principal?',
    minutes: 5,
    melody: true,
  },
  {
    id: '19',
    title: 'Resolver con dos voces',
    concept:
      'En V7–I, la tercera del dominante suele subir a la tónica y la séptima baja a la tercera del acorde de llegada.',
    tasks: [
      'Escucha la demostración de la resolución.',
      'Selecciona la llegada en la progresión.',
      'Canta una voz y sigue la otra en la tablatura.',
    ],
    check: '¿Qué nota de llegada puedes anticipar antes de que suene?',
    minutes: 5,
  },
  {
    id: '35',
    title: 'Elegir intervalos según el acorde',
    concept:
      'Una voz paralela puede producir una tensión. Ajustarla al acorde permite comparar tensión y apoyo.',
    tasks: [
      'Escucha ambas voces con la base MIDI.',
      'Activa Ajustar segunda voz al acorde.',
      'Selecciona un ataque y compara sus notas con el acorde indicado.',
    ],
    check: '¿En qué ataque cambia la llegada cuando ajustas la voz?',
    minutes: 5,
    melody: true,
  },
  {
    id: '36',
    title: 'Melodía con bajo y voz interna',
    concept:
      'En chord melody la voz superior lleva la melodía. El bajo y una voz interior pueden reservarse para los cambios armónicos.',
    tasks: [
      'Activa Chord melody y escucha primero solo la melodía.',
      'Aísla las voces graves y escucha dónde entran.',
      'Combina las capas y toca un compás a la vez.',
    ],
    check: '¿Sigue siendo reconocible la melodía cuando suena el acorde?',
    minutes: 6,
    melody: true,
  },
  {
    id: '37',
    title: 'Repertorio a dos voces',
    concept:
      'Una melodía conocida permite oír cuándo una segunda voz apoya o distrae.',
    tasks: [
      'Escoge un tema y escucha la melodía aislada.',
      'Prueba dos voces y cambia la dirección de la segunda.',
      'Elige una llegada con la progresión y repite a menor tempo.',
    ],
    check: '¿Qué registro deja más clara la frase principal?',
    minutes: 6,
    melody: true,
  },
];

export const triads: PilotStage[] = [
  {
    id: 'triadas-1',
    title: 'Sonoridad',
    concept:
      'La fundamental, la tercera y la quinta forman la tríada. La tercera y la quinta determinan su cualidad.',
    tasks: [
      'Escucha la demostración de mayor y menor.',
      'Canta tercera y quinta antes de tocar.',
      'Abre el desafío auditivo para comparar cualidades.',
    ],
    check: '¿Puedes identificar la tercera sin mirar?',
    minutes: 4,
  },
  {
    id: 'triadas-4',
    title: 'Mástil e inversiones',
    concept: 'El grado que suena más grave determina la inversión.',
    tasks: [
      'Recorre la digitación y escucha el bajo.',
      'Mueve la tríada a una inversión cercana.',
      'Cambia las cuerdas activas desde el mástil.',
    ],
    check: '¿Se conservan las tres clases de altura al cambiar de inversión?',
    minutes: 5,
  },
  {
    id: '32',
    title: 'Armonizar una escala',
    concept:
      'Apilar terceras diatónicas sobre cada grado construye tríadas de cualidades diferentes.',
    tasks: [
      'Elige una colección para armonizar.',
      'Reproduce los acordes de los grados.',
      'Compara una forma mayor y una menor manteniendo la tonalidad.',
    ],
    check: '¿Qué grado produce la tríada disminuida en la escala mayor?',
    minutes: 5,
  },
  {
    id: '28',
    title: 'Oído',
    concept:
      'La cualidad y la inversión describen aspectos diferentes de la misma tríada.',
    tasks: [
      'Responde en el modo Cualidad.',
      'Cambia a Inversión y canta antes la nota inferior.',
      'Repite la postura revelada.',
    ],
    check: '¿Puedes nombrar inversión y cualidad por separado?',
    minutes: 4,
  },
  {
    id: 'triadas-16',
    title: 'Frases',
    concept:
      'Las notas de tríada pueden actuar como puntos de apoyo de un motivo.',
    tasks: [
      'Escucha la frase de referencia.',
      'Abre la armonización y selecciona una melodía.',
      'Alterna ataque en bloque y arpegio.',
    ],
    check: '¿Qué nota de la frase define mejor la llegada?',
    minutes: 4,
    melody: true,
  },
  {
    id: '18',
    title: 'Resolución y conducción',
    concept:
      'Conservar las notas comunes facilita escuchar el movimiento de las otras voces.',
    tasks: [
      'Elige una progresión y escucha dos acordes contiguos.',
      'Selecciona la llegada y compara las posiciones.',
      'Toca primero una sola voz y luego el acorde completo.',
    ],
    check: '¿Qué voz se movió menos y cuál define la resolución?',
    minutes: 5,
  },
  {
    id: 'triadas-8',
    title: 'Progresiones',
    concept:
      'La inversión cambia el bajo y la distancia entre posturas sin cambiar la identidad del acorde.',
    tasks: [
      'Selecciona cada acorde de la progresión.',
      'Toca las voces comunes sin cambiar de registro.',
      'Escucha la secuencia completa y cambia de tonalidad.',
    ],
    check: '¿Dónde conviene conservar una nota para reducir el movimiento?',
    minutes: 5,
  },
  {
    id: 'triadas-17',
    title: 'Chord melody',
    concept:
      'La melodía sigue arriba mientras un bajo y una voz interna explican la armonía.',
    tasks: [
      'Abre la armonización y activa Chord melody.',
      'Escucha la melodía y separa luego las voces graves.',
      'Toca ambos estratos con un pulso cómodo.',
    ],
    check: '¿Puedes mantener la melodía más clara que el acompañamiento?',
    minutes: 5,
    melody: true,
  },
  {
    id: 'triadas-18',
    title: 'Canciones a tres voces',
    concept:
      'Una línea familiar permite comparar la melodía con dos voces de apoyo.',
    tasks: [
      'Escoge un tema del repertorio.',
      'Selecciona Tres voces por terceras y compara con Dos voces.',
      'Aísla la melodía o escucha el arreglo sin la base.',
    ],
    check: '¿Qué articulación hace más claras las tres voces?',
    minutes: 6,
    melody: true,
  },
];

export function pilotGuide(id: string) {
  for (const [label, stages] of [
    ['Terceras y sextas', thirds],
    ['Tríadas', triads],
  ] as const) {
    const index = stages.findIndex((stage) => stage.id === id);
    if (index >= 0) return { label, stages, index, stage: stages[index] };
  }
}

const thirdsPerspectives = [
  ['sonoridad', 'Sonoridad', '21'],
  ['mastil', 'Mástil', '22'],
  ['escalas', 'Escalas', '34'],
  ['frases', 'Frases', '38'],
  ['resolucion', 'Resolución', '19'],
  ['oido', 'Oído', '23'],
  ['progresiones', 'Progresiones', '35'],
  ['canciones', 'Canciones a dos voces', '37'],
  ['chord-melody', 'Chord melody', '36'],
] as const;

export const thirdsLab = thirdsPerspectives.map(([slug, label, id]) => ({
  slug,
  label,
  id,
  href: '#playground/terceras/' + slug,
}));
