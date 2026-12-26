# FretLab V2 · Refactorización de la arquitectura pedagógica

Fecha: 26 de diciembre de 2026. Base: [FRETLAB_PEDAGOGICAL_AUDIT.md](FRETLAB_PEDAGOGICAL_AUDIT.md). Rama `main`, sin commit al cerrar este informe.

Convención del informe: **Implementado** significa que el código existe, compila y lo cubren pruebas o una comprobación en el navegador descrita en la sección 10. **Pendiente** significa que no existe o no se ha verificado.

---

## 1. Resumen

El curso de Aprender deja de ser un catálogo de siete niveles ordenado por módulos de contenido. Ahora es una **secuencia por relaciones**: un Capítulo 0 y siete bloques que crecen desde el centro tonal (I–V–I) hasta la modulación y la composición. Lo cruzan ocho rutas transversales y una gramática de diez principios.

Implementado:

- **Arquitectura en seis capas** en `src/pedagogy`: contenido, catálogo con ids estables, secuencia, rutas, gramática y estado del estudiante.
- **Catálogo completo.** Los 251 elementos existentes (234 lecciones y 17 pasos introductorios) más 22 lecciones nuevas, en total 273. Cada uno tiene un id, una decisión pedagógica y su lugar en uno de los 42 capítulos.
- **Capítulo 0** con siete lecciones y paneles propios: comparación memorizar/comprender, mapa de relaciones, cuatro maneras de organizar, una idea que crece, las cuatro fases, el mapa del curso y la primera experiencia.
- **Eje armónico.** Quince lecciones nuevas, cada una con su pieza final de ocho compases: I–V–I, el IV, familias, cadena de quintas, tensiones, tonicalización, modulación, paralelismo, música no funcional y «misma armonía / misma melodía».
- **Grados por quintas.** Un motor y un componente reutilizables, presentes en las lecciones, el Atlas y el Playground.
- **Recursos melódicos por acorde**, ordenados por compatibilidad: diatónico, después préstamo, después tensión deliberada.
- **Progreso en cuatro estados**: explorada, practicada, completada y comprobada. Visitar una lección nunca cuenta como dominarla.
- **Navegación de Aprender por id.** Portada nueva (Recorrido, Rutas y Mapa), ficha «Por qué esta lección», un principio en contexto y recomendaciones que no bloquean.
- **Base I–V–I** por defecto en «Por capas». El blues sigue disponible como otra manera de organizar.

Pendiente: lo resume la sección 11. Lo principal es la revisión musical humana de lo nuevo, una comprobación con respuesta en más lecciones que las de oído y los grados en el editor de progresiones.

## 2. Arquitectura

Seis capas, cada una en su archivo y sin depender de las que tiene encima:

| Capa | Archivo | Qué guarda | Qué no guarda |
| --- | --- | --- | --- |
| Contenido | `src/units/*`, `pilot-guides.ts`, estudios V1, `src/pieces/*` | Textos, ejemplos y piezas, por módulo y posición | El orden de estudio |
| Repositorio | `src/curriculum.ts`, `src/course.ts` | Nombres y resúmenes de los módulos, y cómo leerlos | Niveles, metas o progreso (eliminados) |
| Catálogo | `src/pedagogy/lessons.ts` | `id · dónde está escrita · decisión · rutas · principios · contexto` | Posición en el curso |
| Secuencia | `src/pedagogy/sequence.ts` | Bloques (0–7) con su pregunta y etapas de la auditoría, 42 capítulos con `needs` y `revisits`, entradas por objetivo | Contenido |
| Relaciones | `routes.ts`, `grammar.ts`, `degrees.ts`, `scale-context.ts` | Las 8 rutas, los 10 principios, los grados por quintas y los recursos por acorde | Estado del estudiante |
| Estado | `src/pedagogy/progress.ts` | Registro `id@estado` en `fretlab.learn.progress`, unido entre dispositivos | Contenido |
| Presentación | `CourseHome`, `CourseMap`, `LessonCard`, `Welcome`, `DegreeMap`, `ResourcePanel` | Lo que se ve | Reglas pedagógicas |

Normas:

1. **Una lección se nombra por su id** (`cadena-quintas`), nunca por su posición. Los módulos de contenido solo crecen por el final, porque su posición es la dirección del material.
2. **La secuencia solo ordena.** Mover una lección es cambiarla de capítulo en `sequence.ts`; su contenido no se toca.
3. **Los prerrequisitos aconsejan.** `recommendedBefore(id)` alimenta el aviso «Te ayudará haber visto antes…», que nunca cierra el acceso.
4. **Visitar no es dominar.** Abrir una lección la marca como explorada. Trabajar en Experimentar o Aplicar la marca como practicada (en las lecciones sin fases, basta con reproducirla). Llegar al final con «Siguiente» la completa. Cuatro aciertos seguidos en su comprobación de oído la dejan comprobada.
5. **Sin sobreingeniería.** El catálogo es un bloque de texto con una línea por lección, analizado al cargar. No hay base de datos ni grafo genérico.

## 3. Cronograma (etapas A–E)

Todo en esta sesión, del 25 al 26 de diciembre de 2026.

| Etapa | Qué | Estado |
| --- | --- | --- |
| A · Modelo | Tipos, catálogo de 273 ids, secuencia de 42 capítulos, rutas, gramática, progreso, grados y recursos por acorde | Implementado |
| B · Capítulo 0 | `welcome.ts` (7 unidades), `Welcome.tsx`, reproductor de frases, base I–V–I | Implementado |
| C · Redistribución | Decisión y contexto por lección; 15 lecciones del eje armónico con piezas finales; aperturas narrativas | Implementado |
| D · Interfaz | Portada de Aprender, ficha de lección, navegación por id, Atlas, herramienta del Playground, comprobación de oído | Implementado |
| E · Validación | Pruebas nuevas y adaptadas, build, revisión en el navegador, documentación y novedades | Implementado (detalle en la sección 10) |

## 4. Capítulo 0 · Cómo aprenderás música con FretLab

El Capítulo 0 se puede saltar: entra en el recorrido como el primer capítulo, pero cualquier lección se abre desde la portada, las rutas o el mapa. No es un tutorial de botones: cada lección trae un ejemplo musical que se toca con el reproductor normal y un panel propio (`Welcome.tsx`).

| # | Id | Lección | Panel |
| --- | --- | --- | --- |
| 0.1 | `que-es-fretlab` | Qué es FretLab: entender en vez de memorizar | Memorizar frente a comprender, y hacia dónde vas |
| 0.2 | `musica-relaciones` | La música como sistema de relaciones | Cadena nota → intervalo → grado → acorde → arpegio → escala → progresión → frase. Cada elemento suena y enlaza a la lección donde se trabaja |
| 0.3 | `reposo-movimiento` | Reposo, movimiento y resolución | I–V–I frente a vamp, pedal y blues, con un reproductor propio |
| 0.4 | `como-crece` | Cómo crecerá tu lenguaje musical | Una idea en siete peldaños: una nota, intervalo, segundo acorde, arpegio, escala, tensión y sustitución. Cada peldaño suena e indica en qué bloque llega |
| 0.5 | `como-funciona-leccion` | Cómo funciona cada lección | Las cuatro fases y dónde está cada herramienta |
| 0.6 | `tu-mapa` | Tu mapa de aprendizaje | El mapa del curso (bloques × rutas) con tu progreso |
| 0.7 | `primera-experiencia` | Tu primera experiencia musical | Fundamental sobre un I–V–I y paso a «Por capas» |

## 5. Matriz bloques × rutas

Bloques con su pregunta y las etapas de la auditoría que cubren:

| Bloque | Pregunta (resumida) | Etapas | Capítulos | Lecciones |
| --- | --- | --- | --- | --- |
| 0 · Cómo aprenderás música | Qué vas a aprender, cómo y por qué en este orden | — | 1 | 7 |
| 1 · El centro tonal | Qué es casa y cómo se sale y se vuelve | E0 · E1 | 7 | 40 |
| 2 · El movimiento armónico | Cómo se mueven los acordes y las voces | E2 | 6 | 47 |
| 3 · La expansión diatónica | Qué hacen los siete grados y cómo se relacionan | E3 · E4 · E5 | 8 | 51 |
| 4 · La tonalidad menor | Qué cambia cuando casa es menor | E6 | 5 | 26 |
| 5 · La expansión cromática | De dónde salen las notas de fuera | E7 · E8 · E9 | 4 | 45 |
| 6 · La transformación | Cómo transformar armonía y melodía | E10 · E11 | 6 | 36 |
| 7 · Integración y autonomía | Cómo decidir por tu cuenta | E12 · E13 | 5 | 21 |

Lecciones de cada ruta por bloque. Una lección puede estar en varias rutas.

| Ruta | B0 | B1 | B2 | B3 | B4 | B5 | B6 | B7 | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Mástil e intervalos | 0 | 11 | 10 | 11 | 2 | 0 | 1 | 0 | 35 |
| Construcción por terceras: acordes y arpegios | 0 | 9 | 12 | 14 | 2 | 3 | 7 | 3 | 50 |
| Ritmo, fraseo y desarrollo melódico | 1 | 13 | 11 | 7 | 3 | 5 | 17 | 9 | 66 |
| Escalas, modos y colores | 0 | 2 | 1 | 6 | 13 | 23 | 19 | 3 | 67 |
| Oído y reconocimiento musical | 2 | 16 | 3 | 7 | 2 | 7 | 1 | 2 | 40 |
| Técnica instrumental | 0 | 2 | 10 | 8 | 1 | 3 | 5 | 3 | 32 |
| Estilos, repertorio e improvisación | 0 | 5 | 5 | 8 | 2 | 7 | 0 | 9 | 36 |
| Blues, armonía modal y organización no funcional | 1 | 5 | 7 | 3 | 4 | 3 | 4 | 0 | 27 |

Gramática: cada principio tiene explicación, cuándo sirve, un sonido, qué se oye, sus límites, sus relaciones, la lección que lo presenta y las que lo refuerzan.

| Principio | Lo presenta | Lo refuerzan |
| --- | --- | --- |
| Por intervalos identifico | `escuchar-antes-tocar` | 15 lecciones |
| Por terceras construyo | `quinta-completa-triada` | 22 |
| Por arpegios me anclo | `arpegios-triadas` | 24 |
| Por quintas navego | `cadena-quintas` | 21 |
| Por semitonos conduzco y resuelvo | `ivi-puerta` | 48 |
| Por escalas y modos coloreo | `jonico-mixolidio` | 65 |
| Por sustituciones y alteraciones transformo | `familias-sustitucion` | 52 |
| Por motivos desarrollo | `una-nota-ritmos` | 49 |
| Por modulaciones cambio de centro | `modulacion-pivote` | 3 |
| Por el oído verifico | `oido-funcional` | 30 |

En una lección solo aparece un principio: el que esa lección presenta o, si no presenta ninguno, el primero de los que refuerza. Los diez juntos solo se ven en Atlas › Gramática, que es una sección de consulta y cada uno va plegado.

## 6. Lecciones conservadas, modificadas, integradas, eliminadas y creadas

La fuente autorizada es la columna de decisión de `src/pedagogy/lessons.ts`. Recuento verificado por script:

| Decisión | Lecciones | Qué significa aquí |
| --- | ---: | --- |
| Conservar | 112 | Mismo contenido; solo cambia el capítulo del curso |
| Contextualizar | 49 | Mismo contenido, con un texto de contexto que dice por qué está ahí y qué añade |
| Reordenar | 44 | Pasa a otro bloque o capítulo, con contexto |
| Ampliar | 26 | Se le suma una relación o un uso nuevo en el contexto o en un panel (grados, recursos, comprobación) |
| Dividir | 4 | La lección se centra en una parte y el contexto dice dónde vuelve el resto (ver la sección 11) |
| Integrar | 16 | Redundante con otra: se coloca junto a ella como repaso o variante |
| Reemplazar | 0 | — |
| Eliminar | 0 | — |
| Crear | 22 | 7 del Capítulo 0 y 15 del eje armónico |

**Integradas (16):**

- Escuchar la escala en tríadas
- Desplazar el acento sin perder el pulso
- Menor armónica y dominante menor
- Menor melódica y colores modernos
- Disminuido simétrico y sustituto tritonal
- Intercambio modal (estudio V1)
- ♭VII7: la puerta de atrás
- Intercambio modal: ♭VI y ♭VII
- Pentatónica superpuesta
- Pentatónicas desde otro grado
- Voicings · cerrado, drop 2 y drop 3
- Aproximaciones y enclosures
- Enclosures · rodear la tercera
- Rodear la llegada: enclosure
- Grupos de tres sobre un pulso de dos
- Polirritmia: tres contra cuatro

**Divididas por contexto (4):** Sonoridad de las tríadas; I–IV–V7–I; Tétradas y notas guía; Arpegios y extensiones.

**Creadas (22):**

- Capítulo 0: las 7 lecciones de la sección 4.
- Eje armónico (`src/units/spiral.ts`):
  - I–V–I: salir de casa y volver
  - ¿Reposa o pide volver?
  - Una escala, dos apoyos: jónico y mixolidio
  - El IV: cadencia plagal y preparación
  - Familias: quién ocupa el sitio de quién
  - Por quintas navego: IV–I–V–II–VI–III–VII
  - Tensiones disponibles y notas a evitar en el ii–V–I
  - Tonicalizar: un dominante para cada grado
  - Modular por un acorde pivote
  - Centros locales: modular sin pivote
  - Paralelismo: mover el acorde entero
  - Otra manera de organizar: vamp, pedal y bucle
  - Misma armonía, nueva melodía
  - Misma melodía, nueva armonía
  - Componer una pieza de ocho compases

**Eliminadas: ninguna.** Las redundancias se integraron en vez de borrarse, por dos motivos. La posición en un módulo es la dirección del material, así que borrar desplazaría direcciones. Y casi todas las «copias» tienen ejemplos distintos que merece la pena repasar. La auditoría ya había retirado ocho copias exactas antes de esta refactorización.

**Repertorio** integrado en cada bloque: `repertorio-centro`, `repertorio-movimiento`, `repertorio-diatonico`, `repertorio-menor` y `repertorio-cromatico`. Además, con `revisits`, varias piezas vuelven más tarde con otro propósito:

- Himno de la alegría, Cumpleaños feliz y Amazing Grace en Rearmonizar;
- Canon y Greensleeves en Solo;
- el Minueto en Componer.

**Ejercicios recurrentes** «Misma armonía, nueva melodía» y «Misma melodía, nueva armonía»: son las lecciones 12 y 13 del eje armónico, y reaparecen como `revisits` en los capítulos de rearmonización y solo.

## 7. Capacidades

| Capacidad | Dónde | Estado |
| --- | --- | --- |
| Ver dónde estás, qué aprendes, por qué y qué sigue | Miga de pan (Bloque › capítulo), «Lección k de n», ficha «Por qué esta lección», botones Anterior/Siguiente con nombre del destino y capítulo | Implementado |
| Qué reutiliza y qué abre cada lección | Ficha: Reutiliza (y de qué lecciones viene), Nueva posibilidad, En el instrumento, Se relaciona con (cada ruta y su lección siguiente) | Implementado |
| Entrada libre | Portada: buscador, 18 entradas por objetivo, Rutas, Mapa; aviso de prerrequisitos que no bloquea | Implementado |
| Grados por quintas y terceras | `DegreeMap`: tonalidad, cadena IV–I–V–II–VI–III–VII, quinta disminuida VII–IV, camino a casa, cadencia plagal, sustitutos por terceras, dominante secundario (real o potencial), fundamental en el mástil y sonido | Implementado en lecciones (Analizar, en las lecciones con quintas, semitonos, transformación o modulación), Atlas y Playground |
| Recursos verticales ordenados | `ResourcePanel`: por acorde, escalas diatónicas → préstamo → tensión deliberada, con tensiones, notas fuera, nota a evitar, conexión por semitono con el acorde siguiente, voicings, origen y uso | Implementado en Analizar |
| Distinguir grado, fundamental, calidad, intervalo, función, dominante real o potencial | Motor `degrees.ts` y textos del panel | Implementado |
| Progreso en cuatro estados | `progress.ts`, portada, mapa y ficha | Implementado |
| Comprobación con respuesta | `EarTraining` en las 40 lecciones de la ruta de oído (intervalos, tríadas o función: reposa / sale / pide volver) | Implementado; solo en esa ruta |

## 8. Cambios técnicos

**Nuevos:**

- `src/pedagogy/`: `model.ts`, `lessons.ts`, `sequence.ts`, `routes.ts`, `grammar.ts`, `progress.ts`, `degrees.ts`, `scale-context.ts`, `titles.ts` y `pedagogy.test.ts`.
- `src/units/welcome.ts`, `src/units/spiral.ts` y `src/pieces/spiral.ts`.
- Componentes: `CourseMap.tsx`, `LessonCard.tsx` (más `PrincipleNote`), `Welcome.tsx`, `DegreeMap.tsx` y `ResourcePanel.tsx`.

**Modificados:**

- `Guided.tsx`: la lección se identifica por id; la ruta es el capítulo del curso; Anterior y Siguiente usan `neighbour`; reanudar guarda el id; registra los estados; incluye los paneles nuevos.
- `CourseHome.tsx`: reescrito.
- `Home.tsx`: bloques y entradas.
- `Atlas.tsx`: «Mapa de habilidades», con sus `requires` contradictorios, se sustituye por Mapa del curso, Grados y quintas y Gramática.
- `Playground.tsx`: herramienta «Grados por quintas».
- `EarTraining.tsx`: tipo `function` y `onPassed`.
- `lesson-finder.ts`: `prepareLessonById` y `openLessonById`.
- `NewsBell.tsx` y `difficulty.ts`: la dificultad es la posición en el curso, y el nombre del nivel es el bloque.
- `curriculum.ts` y `course.ts`: quedan como repositorio de contenidos.
- `layers.ts`: base `ivi` primero; la preferencia pasa a `layers.base`.
- `useChordSound.ts`: `usePhrasePlayer`.
- `narrative-texts.ts`: aperturas de `welcome` y `spiral`.
- `sync.ts`: `DONE` pasa a `fretlab.learn.progress`.
- `learn.css`: estilos nuevos; se acota la regla antigua `.lesson-card strong/span`.
- `news.ts`: cinco entradas en la semana del 21 de diciembre.

**Datos del usuario:**

- El progreso curricular empieza de cero: la clave anterior `fretlab.guided.done` ya no se lee. Se anuncia en Novedades.
- La biblioteca personal, las piezas importadas y las preferencias no se tocan. La única excepción es la base de «Por capas»: la nueva preferencia `layers.base` empieza en I–V–I y la anterior queda sin uso.
- Sincronización: el servidor guarda claves genéricas, así que la nueva viaja igual (lo cubre `sync.test`).

**Documentación:**

- [ROADMAP.md](ROADMAP.md): sección 0.35 y una nota en el catálogo de siete niveles.
- [DESIGN-CONTRACT.md](DESIGN-CONTRACT.md): nueva sección «Arquitectura del curso».

## 9. Decisiones autónomas

1. **Correcciones teóricas a la especificación:**
   - «Mixolidio ♭9 ♭13» es el frigio dominante (la misma colección); el catálogo lo dice así.
   - Eólico y frigio sobre el ii de una tonalidad mayor son préstamos, no opciones diatónicas: `scale-context` los clasifica como préstamo.
   - IV–VII es una quinta disminuida, la única de la cadena; el motor y el panel la señalan.
   - IV–I es una cadencia por derecho propio, la plagal, no solo una preparación.
   - Estar a una quinta no convierte un acorde en dominante: sin sensible y séptima es un «dominante potencial».
   - La organización no funcional (vamp, pedal, bucle, blues, modal) es una ruta propia y no una excepción.
2. **Sin eliminar lecciones**: integración en vez de borrado (ver la sección 6).
3. **«Dividir» por contexto**, no por material: partir un estudio escrito exigiría reescribir sus cuatro ejemplos y su pieza.
4. **Capítulo 0 sin pieza final.** Orienta y toca demostraciones cortas; la prueba de piezas lo exime de forma explícita.
5. **El problema de cada lección** se muestra con la pregunta de su capítulo y su contexto, en vez de un campo nuevo por lección, para no duplicar texto en 273 entradas.
6. **«Comprobada» solo con comprobaciones reales.** Solo la otorga una prueba con respuesta (cuatro aciertos seguidos) y, por ahora, solo existe en la ruta de oído. No se inventaron cuestionarios para el resto.
7. **Ids solo en ASCII** (`ii-semi-v-i` en vez de `iiø-v-i`) para que sean estables en direcciones y almacenamiento.
8. **El 1 de la cadena de quintas se mantiene en I.** La cadena se muestra como IV–I–V–ii–vi–iii–viiø, con números romanos de calidad, porque el panel enseña calidad y función a la vez.

## 10. Pruebas

Ejecutadas al cerrar, con su resultado real:

| Comprobación | Resultado |
| --- | --- |
| `npx tsc --noEmit -p .` | Sin errores |
| `npm test` (Vitest) | 46 archivos, **655 pruebas superadas**, 0 fallos |
| `npm test` (servidor, `node --test`) | **15 superadas**, 0 fallos |
| `npx prettier --check` (src y server) | Sin diferencias, tras formatear |
| `npm run build` | Correcto (aviso de tamaño de chunk que ya existía) |

Pruebas nuevas en `src/pedagogy/pedagogy.test.ts` (19):

- ids únicos y en ASCII;
- cada unidad y paso de cada módulo está en el catálogo una sola vez;
- cada lección está en un solo capítulo;
- los `needs` existen y apuntan solo hacia atrás;
- el recorrido por `neighbour` visita todas las lecciones;
- toda lección no conservada tiene contexto;
- las entradas y los títulos se resuelven y son únicos;
- cada ruta cruza más de dos bloques;
- cada principio se presenta en una lección que lo declara y se refuerza;
- los cuatro estados y la unión entre dispositivos;
- acordes y funciones por tonalidad, la única quinta disminuida, el camino a casa, el dominante real frente al potencial, los dominantes secundarios y sus notas;
- el orden diatónico → préstamo → tensión;
- dórico diatónico frente a frigio prestado sobre el ii;
- la nota a evitar y la ortografía por grado (C♯, F♯).

Las 15 piezas del eje armónico y las 22 lecciones nuevas pasan las pruebas existentes de material:

- se tocan en las 12 tonalidades sin cambiar acordes;
- trastes ≤ 12 o 19 según la prueba;
- no hay que adaptarlas en la tonalidad escrita;
- duran de 8 a 12 compases con ritmo variado y silencios;
- tienen títulos únicos por tempo;
- sus aperturas miden menos de 100 caracteres, no se repiten y deletrean bien las notas en todas las tonalidades.

Pruebas adaptadas: `course.test`, `units.test`, `workshops.test`, `roadmap-iteration.test` (ya no validan niveles), `pieces.test` (exime al Capítulo 0) y `news.test` (añade la herramienta `degrees`).

Revisión en el navegador (build de producción en la vista previa local, 1024 × 768):

- Portada de Aprender: Recorrido, Mapa (8 rutas × 8 bloques).
- Primera lección del Capítulo 0, con la ficha, el principio y el panel.
- Paso del Capítulo 0 al 1.1 con «Seguir en…», que muestra «Capítulo 1.1: …» como siguiente.
- Base I–V–I seleccionada en «Por capas».
- Mapa de grados y recursos por acorde en `cadena-quintas`.
- Atlas › Gramática con un principio abierto.
- El registro `fretlab.learn.progress` anota `@explored` al abrir cada lección.
- Única consola con error: `/api/session` 500, porque la vista previa no tiene servidor de cuentas.

**No verificado:**

- que el sonido de los reproductores nuevos sea musicalmente correcto (solo se comprobó que no dan error);
- la vista de teléfono y la de TV;
- los estados practicada, completada y comprobada en el navegador (sí con pruebas unitarias del registro);
- la herramienta del Playground y los recursos con una progresión editada;
- la revisión musical humana.

## 11. Limitaciones y pendientes

1. **Revisión musical humana** de las 22 lecciones nuevas y las 15 piezas finales. Pasan las pruebas de digitación y forma, pero nadie las ha escuchado con oído de guitarrista.
2. **«Comprobada»** solo es alcanzable en las 40 lecciones de la ruta de oído. El resto puede llegar a completada.
3. **Dividir** es contextual: el material de esas 4 lecciones sigue entero.
4. **Editores.** El editor de progresiones no muestra su propio mapa de grados. El panel de recursos de Analizar usa la progresión que suena en la lección, pero no se ha verificado con ediciones.
5. **Dónde está cada escala en el mástil.** El panel de recursos da estructura, familia, tensiones, nota a evitar, conexión con el acorde siguiente y origen, pero no la posición en el mástil. Esa sigue en Consulta › Escalas.
6. **Progreso anterior.** No se migra: la beta empieza de cero en el curso.
7. **El principio de modulación** solo se refuerza en 3 lecciones, porque el bloque 7 es corto.
8. Los documentos históricos del roadmap (0.10–0.16) siguen hablando de niveles. Se marcó el punto en que quedan sustituidos, sin reescribir la historia.

## 12. Estado final

- **Implementado:** la arquitectura de seis capas; el catálogo de 273 lecciones con ids estables; el Capítulo 0; los siete bloques con 41 capítulos más el Capítulo 0; las ocho rutas; la gramática; los grados por quintas en lecciones, Atlas y Playground; los recursos por acorde; los cuatro estados de progreso; la navegación por id; la base I–V–I; la documentación normativa actualizada; y las novedades.
- **Validado:** con tsc, 655 + 15 pruebas, build y la revisión en el navegador descrita.
- **Sin commit ni despliegue.** El documento de auditoría también sigue sin commit, por decisión expresa.
- **Siguiente paso recomendado:** escuchar el Capítulo 0 y el eje armónico en el teléfono y con guitarra antes de publicarlo.
