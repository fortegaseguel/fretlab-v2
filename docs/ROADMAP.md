# FretLab V2 — programa maestro y control de avance

## Fuentes de alcance
- FretLab original: docs/product-contract.md, docs/FretLab-plan-implementacion.md, docs/FRETLAB_DESIGN.md, docs/pedagogical-traceability.md, IMPLEMENTATION_STATUS.md.
- Mantener como referencia el inventario histórico completo; no asumir que una capacidad de V1 ya existe en V2.
- V2 es un entorno integrado de aprendizaje, exploración, interpretación y reconstrucción de piezas. Las cuatro lecciones piloto se profundizan antes de ampliar el catálogo.

## Reglas no negociables
1. Un único Fretboard, Tablature, Notation, ChordStrip y modelo temporal. Controles por intención, no renderizadores duplicados.
2. Separar armonía escrita, inferida, pedagógica y modificada. No inventar acordes de una melodía.
3. Digitación físicamente válida: región, afinación, cuerdas habilitadas, simultaneidad, extensión compacta y economía de mano. Admitir salto de cuerdas.
4. Original inmutable, versiones reversibles, procedencia y pasaje explícitos.
5. Instrumento primero: controles secundarios plegables, columnas configurables, partitura y tab independientes, tema oscuro/claro y práctica TV.
6. No acreditar aprendizaje por visita ni marcar una funcionalidad verificada sin pruebas.
7. Priorizar profundidad de las cuatro familias actuales antes de aumentar lecciones.
8. No modificar ni desplegar V1 ni Jarvis sin autorización.

## Estado V2 0.8 — implementado no significa verificado
| ID | Entrega | Estado | Aceptación pendiente |
| --- | --- | --- | --- |
| P0-01 | Componentes visuales únicos | Implementado parcial | Igualdad visual y sincronía en tres espacios y tamaños de pantalla |
| P0-02 | Región y ergonomía | Implementado parcial | Generación válida, mano compacta, salto, redigitación y afinaciones |
| P0-03 | Workspace/TV | Parcial | Fullscreen, transporte fijo, zoom, teclado, Dockview o equivalente |
| P0-04 | Contexto musical | Parcial | Identidad, armonía, pasaje, métrica/tempo, pistas, transferencia con retorno |
| P0-05 | Visor de acordes | Implementado parcial | Compases reales, selección, símbolos escritos, inferencias, funciones |
| P0-06 | Validación técnica | Pendiente | CI, build, unit tests, browser smoke y pruebas de audio |
| P1-01 | Intervalos | Parcial | Generación contextual, armonización sobre cambios, tensión/resolución, evaluación |
| P1-02 | Tríadas | Parcial | 18 etapas originales, familias, grupos de cuerdas, omisiones, madres |
| P1-03 | Conducción | Parcial | Optimización conjunta armónica/física, notas guía, enlaces y pedal |
| P1-04 | Pentatónica | Parcial | Motivo, ritmo real, silencios, notas objetivo, cromatismo contextual |
| P1-05 | Playground | Parcial | Contexto compartido, comparación A/B, intersecciones, madres, outsiders, sustituciones, estructuras |
| P1-06 | FretJam | Parcial | Repertorio original, pistas/voces, pasajes, transformaciones y oportunidades reversibles |
| P1-07 | Audio | Parcial | Metrónomo/base inicial, muestras originales, mezcla, estilos y tempo variable |
| P1-08 | Biblioteca | Parcial | Exportación, binarios, etiquetas, identidad de fuente, persistencia privada y recuperación |
| P2-01 | Atlas de habilidades | Pendiente | Prerrequisitos, declarado/en práctica/demostrado, evidencia |
| P2-02 | Niveles y estilos | Pendiente | Cinco niveles acumulativos y vocabulario jazz, neo soul, gospel, blues, funk, rock, fusión |
| P2-03 | Homologación curricular | Diferida | Inventario original de 30 capítulos, 41 unidades, 10 laboratorios, 67 microlecciones, 134 variantes y referencias |
| P2-04 | Jarvis | Pendiente | API privada, tutor contextual, trabajos, biblioteca, secretos, respaldos |
| P2-05 | Aceptación | Pendiente | Músico, TV física, accesibilidad, navegador, fidelidad GP, recuperación de datos |

## Próximas entregas
A. Estabilidad e instrumento: ejecutar suite y build, navegador; navegación por compás, paneles, modo TV y transporte común.
B. Armonía contextual: progresión editable, acorde anterior/actual/siguiente, notas objetivo, capas, acompañamiento separado. Distinguir ejemplos escritos de hipótesis.
C. Profundidad de cuatro estudios: recuperar material original por etapas, generación de intervalos por acorde, tríadas por grupos/inversiones, conducción conjunta, fraseo pentatónico con ritmo y llegada.
D. Continuidad: abrir el pasaje en Playground, volver conservando estado, comparar, guardar y aplicar cambios reversibles en FretJam.
E. Repertorio y audio: preservar binarios y pistas, articulaciones, cambios de métrica y tempo, muestras, mezcla y práctica por secciones.
F. Conocimiento: atlas, niveles, estilos y oportunidades ligadas a lecciones y eventos reales.
G. Persistencia privada y homologación gradual. No ampliar el currículo antes de aceptación de los pilotos.

## Protocolo de cada incremento
- Identificar IDs afectados y criterios de aceptación.
- Reutilizar el código y contenido original cuando sea compatible.
- Registrar archivos, comportamiento y pruebas efectivamente ejecutadas.
- No cerrar brechas globales por una demostración parcial.
- Mantener V1 intacto y actualizar este documento.

## Incremento 0.9 — armonía contextual

- Reconocer terceras y sextas como estructuras parciales, sin confundirlas con un acorde completo. Las hipótesis de contexto pedagógico se distinguen de la armonía escrita.
- Generar frases sobre Imaj7–vim7–iim7–V7, iim7–V7–Imaj7, cadencia mayor y menor. Cobertura de intervalos, región y cuerdas; notas del acorde en comienzos de compás y cierre melódico sobre nota del acorde. No implica validación estilística humana.
- CI ejecuta pruebas y build; no declarar entrega aceptada hasta consultar resultados y comprobar audio y navegador.
- Sigue pendiente completar el ciclo de cuatro compases en ejercicios de longitud insuficiente, armonización cromática sobre dominantes, patrones de acompañamiento expresivos, restauración del sampler original, y aceptación de las cuatro familias.

## Corrección de rumbo posterior a 0.9

[Contrato de diseño](DESIGN-CONTRACT.md) prevalece sobre expansión de funcionalidades. Se recuperan tokens originales y las 18 guías de los pilotos. La equivalencia funcional y visual permanece pendiente. No ampliar catálogo ni declarar versión completa antes de validar los pilotos.

## Guided learning increment

Primary Aprender now uses Guided, with the prior Study available as a free exercise laboratory. Imported 61 original authored examples across 13 blocks, preserving timed phrases and variant intentions. Added five traditional/public-domain melody fragments for application with pedagogical harmony. Discover, understand, experiment and apply have distinct presentation/material operations; autoplay is opt-in. Remaining acceptance: musical review of all arrangements and source rhythm, stage-specific theory beyond recovered guides, browser autoplay and build, complete ergonomically constrained arrangements and standards catalog. Do not classify as stable release until CI and instrumental review pass.

## Incremento de práctica y sonido

P0-02: búsqueda de región viable y adaptación de registro explícita; conserva restricciones de salto. P1: ejemplos guiados extendidos a cuatro compases mediante repetición. P1-07: síntesis local de cuerda pulsada, tres timbres, mezcla, ocho patrones originales, cuenta previa y modo práctica. Pendiente: sampler grabado, revisión musical, patrones adaptados a todas las métricas, pruebas de navegador y aceptación en TV. CI requerido.

## Incremento de catálogo

Por decisión del usuario se elimina el modo TV: priorizar instrumento dentro del viewport normal, sin overlay. Metrónomo con canal independiente y preferencia persistente; validación auditiva pendiente. Cuatro capítulos nuevos, ocho unidades, dieciséis ejemplos de cuatro compases y tres melodías tradicionales adicionales. Rediseño visual moderno diferido por decisión del usuario. Entrega mediante PR y CI antes de integrar main.

## Revisión curricular integrada

No separar fundamentos en un capítulo independiente de Aprender. Orden: intervalos, tríadas, tétradas, conducción, pentatónicas, modos y complejidad creciente. Cada familia comienza con su definición, escucha de escala, armonización, arpegios cuando corresponda, progresiones básicas, fraseo y aplicación. Playground es el único laboratorio libre. Se incorporan atlas declarativo, referencia armónica contextual, persistencia local y anticipación de región sin números. Evaluaciones, Jarvis y modo TV fuera del alcance actual. Pendientes: revisión musical de combinaciones, integración total de controles de Playground, diseño visual, editor y transformación por pasajes, muestras y articulaciones, biblioteca avanzada y aceptación en navegador.


## Iteración de calidad musical y diagramas contextuales

Se conservan los capítulos, las progresiones adicionales y el instrumento compartido. Cuatro cadencias de referencia (I–IV–V7–I, i–V7–i, ii–V7–Imaj7 y iiø–V7–i) con tres frases originales de dificultad creciente por cadencia. El cuarto compás da espacio a la conclusión musical; no implica otro grado. Las frases son datos transportables y conservan ritmo, silencios y armonía al pasar al Playground. Las resoluciones se calculan desde los acordes reales en el modelo, en ambos sentidos y con distancia mínima por clase de altura; no son un algoritmo de contrapunto simultáneo. Las introducciones de intervalos y acordes muestran diagramas y ofrecen el instrumento opcional; escalas menores y cadencias tienen sus propias visualizaciones. La aplicación importa el material seleccionado al Playground para escuchar, transponer en la región, aislar la voz superior, restaurar y guardar, sin modificar su original.

Pendiente: editor de notas y acordes por pasaje, articulaciones interpretativas avanzadas, controles completos de voicings/tensiones personalizados en los estudios diseñados, más ejemplos de todos los estilos y revisión visual y auditiva en navegador. Las frases diseñadas no se hacen pasar por combinaciones aleatorias. El registro de prácticas no es una evaluación automática.

## Iteración 0.10 — catálogo progresivo, funciones de notas y progresiones editables

Especificación base: catálogo de siete niveles, estándar de ejemplos progresivos y arquitectura pedagógica (aprendizaje guiado ↔ laboratorio).

Entregado:
- *(Sustituido en 0.35 por la arquitectura de bloques, rutas e ids estables; ver la sección 0.35.)* Catálogo en siete niveles (`src/curriculum.ts`). Cada capítulo existente vive en un solo nivel; cada tema de la especificación se declara disponible, parcial o pendiente, con enlace al capítulo o a la herramienta donde existe. El estado describe contenido, no aprendizaje verificado. El nivel 2 aún no tiene capítulo propio.
- Funciones de las notas (`src/note-roles.ts`, `NoteRoleStrip`): fundamental, nota guía, nota del acorde, tensión, nota de paso, cromatismo y objetivo, con reglas explícitas (tiempo fuerte o duración ≥ 1 pulso para tensiones; 11 sobre tercera mayor como nota a evitar; sensible diatónica en menor). Se muestran en la franja del compás (visible con el mástil oculto) y en el mástil durante la reproducción. Nombres por grado del acorde.
- Progresiones modificables (`src/progression-edit.ts`, `ProgressionEditor`): grado y calidad por compás. Frases diseñadas: rearmonización con la melodía intacta. Recursos generados: se regeneran sobre la nueva progresión. Armonía marcada como `modified` y separada de la pedagógica; la original se conserva.
- Transferencia con configuración (`src/lesson-transfer.ts`): el ejemplo llega al Playground con tonalidad, variante, semilla, progresión editada, región, cuerdas y salto. En el Playground se cambian sin reconstruir el ejemplo; "Restaurar original" vuelve al estado de la lección.
- Visibilidad de paneles independiente por capítulo y en el Playground.

Correcciones:
- El Playground ya no queda fijado al último ejemplo transferido: "Explorar en Playground" abre el modo libre y el ejemplo puede cerrarse.
- Las 12 frases diseñadas usan figuras notables (corchea o negra); antes la partitura no podía dibujarlas.
- Intención de iiø–V7–i v2 alineada con las notas reales.

Verificación efectivamente ejecutada: 55 pruebas unitarias, `tsc`, `vite build` y prueba de humo en Chrome headless (catálogo, funciones de notas, edición de progresión, transferencia, cambio de tonalidad y variante, cierre del ejemplo, partitura de las 12 frases × 4 compases). No verificado: audio real, revisión musical humana, dispositivos móviles.

Criterios de aceptación de la especificación:
| Criterio | Estado |
| --- | --- |
| Ninguna lección obliga a utilizar el mástil | Cumplido: paneles ocultables por capítulo y funciones visibles sin mástil |
| Cuatro progresiones transportables y modificables | Cumplido |
| Diagramas de resolución desde los acordes seleccionados | Cumplido, incluye acordes editados |
| Variantes de dificultad progresiva | Cumplido en las cuatro progresiones; resto del catálogo parcial |
| Digitaciones respetan la región | Cumplido (pruebas) |
| Notas objetivo y tensiones identificadas visualmente | Cumplido en franja y mástil; partitura sin color |
| Reproducir, editar y trasladar al laboratorio | Parcial: armonía, tonalidad, variante y región editables; sin editor de notas |
| Lecciones existentes se conservan | Cumplido |
| Coherencia entre diagramas, mástil y notación | Parcial: nombres enarmónicos del mástil y del selector siguen con sostenidos |

Pendiente: capítulo de navegación del mástil (nivel 2), secuencias interválicas, articulaciones, estructuras superiores y voicings drop, editor de notas por pasaje, color de funciones en la partitura, ortografía enarmónica según tonalidad en mástil y nombres de acorde, revisión musical y auditiva humana.

## Iteración 0.11 — experiencia de aprendizaje (UX/UI y accesibilidad)

Referencia visual: paquete de diseño de FretLab (`03_DISENO_VISUAL.md`, pantallas `01-temario` y `02-leccion`).

Entregado:
- Shell: una sola navegación principal (se elimina el riel lateral duplicado; la barra inferior queda solo en móvil), `aria-current`, enlace «Saltar al contenido», alternancia de tema con estado accesible y acceso «Seguir practicando» cuando hay una sesión en FretJam.
- Temario (`src/components/CourseHome.tsx`): tarjeta «Continuar/Empieza aquí» con progreso, búsqueda sin acentos, filtros por nivel, capítulos numerados con resumen y estado, «Qué cubre este nivel» con disponibilidad honesta por tema, entradas por objetivo («Entra donde quieras») y acceso al Playground.
- Lección: breadcrumb, una sola cabecera con nivel, posición y objetivo; recorrido del capítulo en la columna izquierda (introducción y estudios con estado practicado/actual); etapas Descubrir → Aplicar visibles como pasos; el instrumento va inmediatamente después del ejemplo y los diagramas de profundización después; «Cambia el ejemplo» agrupa progresión, edición y variantes; navegación anterior/siguiente fija al pie con el nombre del destino.
- Guía de cada paso introductorio (`src/lesson-steps.ts`): objetivo, explicación, qué escuchar, qué tocar y qué viene después para intervalos, tríadas y tétradas. Panel derecho «Tu objetivo» con Escucha · Practica · Otros ejemplos · Comprueba.
- Diagrama de intervalos reescrito: nombre del intervalo, notas, 12 semitonos visibles e inversión explicada en una frase.
- Tokens del tema oscuro alineados con la paleta de referencia; botón primario azul claro con texto oscuro. Contraste de texto ≥ 4.5:1 en ambos temas (cálculo WCAG de los pares de tokens).
- Accesibilidad: anillo de foco visible, objetivos táctiles ≥ 40 px fuera del instrumento, `prefers-reduced-motion`, textos alternativos de progreso, pasos con `aria-current="step"`, botones de selección con `aria-pressed`.
- Fuentes formateadas con Prettier (`npm run format`) y `package-lock.json` versionado.

Correcciones:
- Completar «Fraseo y aplicación» registraba como practicado el primer estudio de aplicación; ahora registra su propio paso.
- El progreso del capítulo cuenta pasos de introducción y estudios por separado.
- Al recargar se retoma el capítulo, paso y estudio exactos.
- Un bloque heredado del tema oscuro con colores fijos sobrescribía los tokens (acento verde); ahora usa tokens.
- El objetivo ya no se repite en cabecera y panel; el título de la lección ya no aparece dos veces.

Verificación efectivamente ejecutada: 59 pruebas unitarias, `tsc`, `vite build` y revisión en navegador (escritorio 1440×900, móvil 375×812, tema claro y oscuro, recorrido completo de la introducción, retomar tras recarga, Atlas → capítulo). No verificado: lector de pantalla, TV física, revisión musical humana de los textos nuevos, audio.

Pendiente de diseño: aplicar el mismo lenguaje visual a Playground, FretJam, Atlas y Biblioteca; transporte del instrumento con la composición de referencia; modo práctica de pantalla grande.

## Iteración 0.12 — tutor contextual de descubrimiento

La columna derecha de la lección deja de ser un resumen de objetivos y pasa a ser un tutor (`src/tutor.ts`, `src/components/Tutor.tsx`) que acompaña la exploración:
- **Qué estás viendo**: descripción derivada del material realizado (compases, tonalidad, acordes, número de voces, ritmo, silencios y trastes realmente usados) o del diagrama/taller del paso.
- **Qué cambió**: tras cada cambio (etapa, variante, versión, tonalidad, progresión, recurso, semilla, ejemplo, salto, cuerdas, región o edición de acordes) explica su efecto musical y compara las notas que suenan antes y después, nombradas por grado respecto de la tónica (p. ej. «E♭ (♭5)»).
- **Ahora tú**: consigna de la etapa, demostración y modo práctica.
- **Para descubrir**: una pregunta antes de la explicación; en Descubrir la explicación se revela a pedido para incentivar escuchar primero. Preguntas propias en cada paso de introducción.
- **Prueba esto**: hasta tres exploraciones aplicables con un clic y con su motivo (versiones del ejemplo, terceras/sextas/apoyo armónico/notas objetivo, aplicar sobre una progresión de referencia, otro recurso, otra realización, transportar, salto de cuerda, llevar al Playground). Las ya probadas se reemplazan.
- **Ya exploraste**: registro de lo probado en el estudio actual. No es evaluación ni puntuación.
- Las guías de los pasos se escriben por grados y se nombran en la tonalidad que suena.

Corrección musical encontrada por el tutor: `applyVariant` construía terceras, sextas e intervalos combinados con la escala mayor sobre la tónica del ejemplo; en ejemplos menores (Am) producía C♯ y F♯. Ahora usa la menor natural (relativa) y, para notas fuera de la escala como la sensible, elige el intervalo que pertenece al acorde que suena. Prueba de regresión en `src/tutor.test.ts`.

Verificación efectivamente ejecutada: 66 pruebas unitarias, `tsc`, `vite build` y navegador (escritorio y móvil; secuencias de sugerencias sobre Pentatónicas y fraseo y sobre el paso 1 de intervalos con transposición). No verificado: lector de pantalla y revisión musical humana de los textos del tutor.

## Iteración 0.13 — voces y armonización (texturas hasta chord melody)

Implementado (P0 del plan maestro: texturas):
- `src/textures.ts`: escalera de texturas sobre cualquier ejemplo con armonía, como voces escritas reales (no acompañamiento de fondo): Original, Solo melodía, Melodía + segunda voz, Melodía + bajo, Tres voces, Acorde completo + melodía, y Personalizado (segunda voz por terceras/sextas/automática, bajo por fundamentales o conducido, voz interna con notas guía, acorde completo, apoyos en cambios de acorde o también en tiempos fuertes).
- Reglas: la melodía no cambia y queda siempre arriba de todo lo que suena con ella; la segunda voz es diatónica (menor natural en tonalidades menores, sensible del acorde cuando corresponde); el bajo usa fundamentales en registro grave y se reataca en cada compás (sin ligaduras); no hay acompañamiento en la anacrusa.
- Viabilidad: cada instante se comprueba en el mástil. Si un acorde no cabe se reduce (sin quinta → shell → solo bajo → melodía sola) y la reducción se informa en la interfaz. `realizeVoiced` digita voces con ritmos distintos manteniendo las notas sostenidas en su cuerda y abre la mano hasta 5 trastes solo si hace falta, avisándolo. `anchors()` ahora respeta `maxSpan` (antes fijaba 4 trastes).
- Partitura a dos voces (melodía con plica arriba, acompañamiento con plica abajo) en la lección y en FretJam.
- Voces silenciables: lo silenciado se sigue viendo en mástil, tablatura y partitura pero no suena, para tocarlo uno mismo.
- Tutor: explica cada textura, propone el siguiente peldaño y «Silencia la melodía y tócala tú»; describe qué voces suenan.
- Ortografía enharmónica: `chordName(h, tonic)` nombra la raíz por grado (B♭ en Fa, no A♯) en la franja de compases, la referencia armónica, el editor de progresión y el tutor.

Verificación: 76 pruebas (texturas sobre Himno a la alegría y Greensleeves: melodía intacta y arriba, segunda voz diatónica, bajo en fundamental, notas guía, acorde completo solo con notas del acorde, una cuerda por nota en cada instante, anacrusa); medición de las ocho melodías del repertorio × cuatro texturas en Do y en Fa (todas digitables, < 60 ms); navegador en escritorio y móvil.
No verificado: escucha humana de los arreglos generados, lector de pantalla; la digitación de chord melody es heurística (no usa todavía el motor de digitación P0 con dedos asignados).

## Iteración 0.14 — motor de digitación (P0 fase 1)

Incidencia: un barrido de todo el catálogo (1.082 ejemplos y variantes × 12 tonalidades × región 0–4, 5–8 y 0–24, salto de cuerda y solo cuatro cuerdas; 30.296 realizaciones y 2.384 texturas) daba 4.085 fallos con el mensaje genérico «no existe una digitación». La causa principal era una restricción oculta de extensión de mano (4 trastes fijos), justo lo que prohíbe AC-04.

Implementado (`src/fingering.ts`, `realize`, `realizeVoiced`):
- Extensión separada de la región: siempre se busca primero la postura compacta (un dedo por traste) y se abre la mano un traste cada vez hasta el máximo elegido por el alumno («Extensión máxima de la mano»: compacta 4, moderada 5 [predeterminada], amplia 6). Si hace falta abrir, se indica con «Postura extendida · N trastes».
- Diagnóstico explícito cuando no hay solución: qué notas, en qué compás y tiempo, por qué (salto obligatorio, cuerdas habilitadas, extensión, registro fijado o registro de la guitarra) y los cambios únicos que lo resolverían, como botones. Ninguna restricción se relaja sin acción del alumno.
- Disposiciones alternativas: acordes escritos en posición cerrada que no caben se tocan en drop 2 o drop 3, conservando la melodía; el cambio se informa por compases.
- La variante «apoyo armónico» genera ahora disposiciones tocables (notas del acorde en posición abierta, sin segundas pegadas) en vez de clusters.
- Dedos: cada nota lleva dedo (0 al aire, 1–4), posición de la mano, estiramientos y cejillas. Si dos notas caen en el mismo traste reciben dedos distintos cuando hay uno libre, o se marcan como cejilla. Se muestran sobre las notas que suenan en el mástil y en su etiqueta accesible.
- El tutor describe la postura, los dedos, los cambios de posición de la mano y las disposiciones adaptadas, y explica el cambio de extensión.

Resultado del barrido: 0 fallos con la configuración predeterminada en todo el catálogo, las 12 tonalidades y cualquier región, incluida 0–24, y 0 fallos en texturas. Los 1.381 casos restantes vienen de restricciones explícitas: 1.334 por salto de cuerda obligatorio, que con terceras exige 5 o 6 trastes, y 47 por usar solo cuatro cuerdas. Todos reciben diagnóstico, y salvo 5 todos ofrecen al menos un cambio. Los 5 que quedaban sin propuesta se corrigieron considerando las disposiciones drop, aunque el barrido no volvió a ejecutarse después de esa corrección. Hay pruebas permanentes en `src/fingering.test.ts`: barrido de originales y variantes en 4 tonalidades y 2 regiones, y tétradas generadas en 12 tonalidades.

No verificado: ergonomía real con la guitarra (los dedos son heurísticos y no consideran todavía la conveniencia de cejilla completa ni de sustitución de dedo), lector de pantalla y tablet.

## 0.15 · Interpretación, repertorio, improvisación y arreglos

### Recorridos disponibles

- **Mi biblioteca → Importar Guitar Pro → FretJam.** El importador conserva los ligados de prolongación, hammer-on, pull-off, slides de entrada y salida, slides ligados o con nuevo ataque, curvas de bend y retorno, vibrato, staccato, palm mute, notas fantasma y notas muertas. La tablatura identifica las técnicas y muestra × en la nota muerta. Para recuperar efectos de una pista importada antes de este cambio, importa otra vez el archivo original.
- **Playground → Interpretación expresiva.** Diez ejemplos de un compás con consigna de ejecución. A y B reproducen el pasaje desde el inicio del rango, con ataques neutros o con las técnicas escritas. Se conservan las ligaduras de duración. La comparación está disponible también en el reproductor de una pista con técnicas. Los ejemplos y las importaciones usan el mismo motor.
- **Aprender → Repertorio aplicado.** Se recuperan las 21 entradas de V1 desde su catálogo de grados y duraciones. Se mantienen los índices previos de V2 y se evitan duplicados de notas y ritmo. Hay 27 entradas en total, incluidos fragmentos y variantes. Se conserva la anacrusa de Amazing Grace y se desplaza la entrada de Cumpleaños feliz al último pulso del compás. Las armonizaciones son didácticas.
- **Aprender → Improvisación final.** Cierre de cada lección y acceso anticipado en los estudios por etapas. Hay una consigna por capítulo, una sugerencia de notas sobre el primer acorde y un bucle ajustable por compases. Se puede usar la armonía del ejemplo, elegir una canción, seleccionar una pista guardada o cargar un Guitar Pro local. En las canciones se puede alternar entre la base sola y el ejemplo con la base. La carga directa dura durante la actividad. Para conservar una pista, impórtala desde Mi biblioteca.
- **Playground → Melodía y armonía.** Admite el material de una lección, una creación del Playground, una canción o una versión guardada. Enriquecer añade aproximaciones cromáticas de corchea dentro de la región. Simplificar reduce ataques, conservando los límites armónicos y de compás. Ambas trabajan sobre la línea superior. Las opciones de armonía conservan la partitura y modifican el cifrado y la base audible hasta un pulso antes del destino. Incluyen V7 principal o secundario, dominante de paso por sustitución tritonal, tríada disminuida ascendente y dominante aumentado. Se puede deshacer, restaurar, guardar una variante y enviarla a FretJam. El historial local desaparece al salir del editor.
- **Reproducción larga.** El transporte programa los próximos 400 ms para evitar que las notas futuras desplacen el inicio de una pieza al alcanzar el límite de 96 voces. La búsqueda de ligados recorre el siguiente ataque de cada cuerda. El aislamiento de la primera voz usa la voz escrita o la altura superior de cada ataque.

### Verificación realizada

- 92 pruebas en 15 archivos y compilación de producción correctas. Dos archivos GP7 generados con alphaTab comprueban la lectura binaria, las curvas y la diferencia entre slide ligado y con nuevo ataque. Se comprobaron las 21 melodías de V1, las transformaciones, el respeto de la región y la conservación del original.
- Chromium de escritorio con compilación de producción. Se abrió y cerró la actividad desde los 11 capítulos. Se probó una canción, se cargó una pista GP7 y se reprodujo. El Himno a la alegría pasó de 30 a 44 notas al enriquecerlo y a 16 al simplificar esa variante. Se probaron los cuatro tipos de acorde, deshacer y restaurar.
- Web Audio en Chromium. Se midió salida en los diez estudios A/B y se renderizaron 40 pares con eléctrica limpia, acústica, jazz cálido y saturada. Se decodificaron 54 muestras por configuración y hubo diferencia de señal en cada par. La medición no evalúa el realismo de la interpretación.

### Pendientes y límites

- Escucha crítica con guitarra y audífonos, balance de ataques y volumen, comparación con interpretaciones reales y prueba táctil en tablet. Validar bucles largos con pestaña en segundo plano y revisar la continuidad entre vueltas.
- Probar GP3/4/5 y GPX reales, combinaciones simultáneas, cambios de tempo y métrica, repeticiones, afinaciones especiales y persistencia del archivo binario. La práctica usa una pista con digitación por vez y tempo fijo. Quedan la mezcla de pistas simultáneas y los símbolos convencionales de técnicas en pentagrama.
- Afinar las consignas de improvisación por ejercicio y los objetivos por cambio de acorde. Ampliar las variantes melódicas a voces independientes y escribir en la partitura los nuevos acordes de paso como posiciones de guitarra opcionales. La edición armónica requiere acordes de partida contiguos. Revisar las tensiones resultantes de oído.
- Vite informa paquetes mayores de 500 kB, entre ellos alphaTab y VexFlow. Revisar la carga inicial y el uso de memoria en dispositivos móviles.

## 0.16 · Transporte y estudios de aplicación en niveles 2 a 7

### Transporte

- El botón Expandir reproductor muestra la guitarra, el estilo de acompañamiento y los cinco volúmenes dentro de la barra. Al contraer o minimizar se ocultan. En modo acoplado se abren con el desplegable de sonido del propio reproductor. El instrumento conserva las preferencias al cambiar de tamaño.
- La comparación A/B de técnicas continúa junto al ejemplo para poder alternar tomas con el transporte compacto.

### Aprender

Cada uno de los seis capítulos nuevos incluye tres estudios. Cada estudio tiene cuatro ejemplos originales de cuatro compases, una pregunta de escucha con respuesta explicada, una tarea por etapa y una consigna propia de improvisación. Las etapas Descubrir, Comprender, Experimentar y Aplicar cambian el ejemplo audible. Aplicar mantiene el recurso de la lección. Desde la improvisación se puede elegir otra base. Los capítulos están en el temario, la búsqueda y el Atlas.

| Nivel | Capítulo | Estudios |
| --- | --- | --- |
| 2 | Rutas y posiciones | Fragmentos CAGED sobre las tres primeras cuerdas, arpegios en tres direcciones, saltos y notas comunes |
| 3 | Desarrollo melódico y ritmo | Secuencias por terceras y cuartas, enclosures, acentos de tres corcheas en 4/4 |
| 4 | Escalas sobre el dominante | Cuatro menores paralelas, pentatónica y colores del V, lidio dominante y alterada |
| 5 | El momento de resolver | Anticipación y retardo, iiø–V–i, cadencia rota y retorno |
| 6 | Estructuras superiores y voicings | Tríadas sobre V7, disminuido y sustituto tritonal, cerrado y drop 2/3 |
| 7 | Del motivo al solo | Desarrollo de un solo, blues y funk, rearmonización con la melodía fija |

En los estudios instrumentales de cuatro compases, «Practicar enlaces» calcula los extremos de la voz superior a partir de la partitura realizada. Se puede repetir cada pareja de compases o escuchar los dos primeros y tocar la respuesta sobre la base. El botón de vuelta restaura la frase completa. Las digitaciones sugeridas usan únicamente cuerdas habilitadas. Si el grupo necesario está desactivado, se informa la adaptación.

### Comprobaciones y próximos pasos

- 118 pruebas locales y compilación de producción. Se comprobaron 864 realizaciones de los ejemplos nuevos (72 × 12 tonalidades) con la política de extensión predeterminada. Se verificaron las formas CAGED en Do, las octavaciones drop y los cambios de llegada.
- En Chromium se recorrieron las cuatro etapas y el cierre de los 18 estudios. Se comprobó la reproducción del enlace 2–3 y el turno de respuesta. Se revisó el transporte a 1440, 800 y 360 px de ancho, el cambio de modo y la conservación de ajustes.
- Pendientes de revisión musical con guitarra y prueba táctil física. La forma G completa se estudia en Playground. En el ejercicio de tres voces se omite su duplicación de fundamental. El retardo se rearticula al cambiar de compás. Drop 3 se presenta en arpegio. Faltan más posiciones simultáneas y conducción en otros grupos de cuerdas.
- Extender las preguntas, respuestas y aplicaciones propias al catálogo anterior. Explorar frases de 8 y 12 compases, otras métricas y el uso de articulaciones en las frases de estilo. Siguen vigentes los pendientes de audio e importación de 0.15.

## 0.17 · Lectura del mástil y práctica por pasajes

- Al finalizar, la reproducción queda detenida al inicio del ejemplo o del rango elegido. La pausa conserva el punto de lectura. El bucle vuelve al primer compás seleccionado sin repetir la cuenta previa.
- El mástil compartido distingue cuerdas por grosor y número, separa las cuerdas al aire de la primera posición mediante una cejuela y marca 12 y 24 con dobles incrustaciones. La nota actual aparece rellena, el ataque siguiente tiene un contorno discontinuo y los demás ataques previstos usan anillos pequeños. El dedo se muestra junto a la nota y el grado se consulta en «Funciones de las notas». Las cuerdas permanecen identificadas al desplazar el mástil.
- «Notas de la frase» sustituye a «Referencia armónica». Cada aparición del acorde tiene su propio análisis. Se pueden escuchar las notas escritas y probar una resolución cercana desde una nota ajena al acorde. Se incluyen las voces de guitarra sostenidas desde el pasaje anterior, sin contar dos veces las octavas. Se distingue una hipótesis de armonía inferida de un acorde completo escrito.
- «Comparar escalas madres» ordena los modos de la mayor, menor armónica y menor melódica según las notas de la frase que quedan fuera. Si dos opciones compatibles cambian en un solo grado, se pueden contrastar ambas alturas. En «Escalas sobre el dominante», primer estudio, compás 2, E–F–G–A sobre Am permite comparar B♭ en La frigio con B en La eólico. F→E es una propuesta de práctica. La compatibilidad por notas no determina por sí sola la función armónica.

### Verificación y pendientes de diseño

- 124 pruebas unitarias y de integración, compilación de producción y pruebas en Chromium. Se revisaron la pausa, el retorno completo, la selección 2–3, el bucle, el seguimiento de partitura y tablatura, la navegación por teclado y el desplazamiento del mástil en anchos de 360, 800 y 1440 px.
- Próxima revisión de diseño propuesta. Probar con guitarra una vista de práctica que dé prioridad al mástil, la lectura y el transporte, y una vista de análisis que reúna tutor, funciones y comparación. Comprobar si se entiende la diferencia entre dedo, grado y anticipo sin explicación. Validar en tablet física el tamaño táctil y la barra flotante.
- Próximas pruebas musicales. Contrastar las resoluciones sugeridas con la conducción real de cada voz, escuchar cada alternativa sobre la base a tempo y revisar los cambios de acorde en importaciones Guitar Pro. El análisis actual usa la altura escrita y no sigue variaciones continuas de afinación de bends o vibratos. Se mantienen los pendientes de 0.15 y 0.16.

## 0.18 · Partitura por sistemas, interpretación de los ejemplos y estudios completos

### Lectura y navegación

- La partitura dibuja sistemas de 1, 2 o 4 compases según el ancho, con tamaño estable, armadura, cifrado en cada cambio, barrado, ligaduras, tresillos y semicorcheas. Las piezas de más de 12 compases se muestran por páginas de ocho. Las plicas siguen el color del tema y se espera a la fuente musical antes de medir. Las notas del acorde se nombran desde el acorde (La♯ sobre F♯7) y el resto desde la tonalidad, también en la franja de funciones.
- H, P y sl. aparecen en la partitura. La tablatura usa signos habituales y conserva el nombre completo en la ayuda emergente.
- El logo abre siempre el índice de contenidos. «Aprender» también lo hace si ya se está en esa sección. La lección abierta queda disponible en Continuar.

### Interpretación y acompañamiento

- Los ejemplos de estudio, antes sin articulaciones ni dinámica, tienen una lectura interpretada con acentos métricos, rasgueo de los acordes, hammer-on, pull-off, slide y vibrato. Las reglas son explícitas y cada técnica se explica por compás. No cambian altura, ritmo, cuerda ni traste. A reproduce lo escrito y B lo interpretado.
- La base enlaza los acordes por el movimiento más corto. En swing y blues el bajo llega al acorde siguiente por semitono, y la guitarra toca las corcheas con swing sin alterar los tresillos.
- El estilo «Según el ejemplo» usa el que pide cada estudio. Los estudios con tempo propio guardan su ajuste por separado. Las importaciones de Guitar Pro conservan dinámicas y acentos.

### Ejemplos

- Ocho estudios originales, uno por unidad en Séptimas, Modos, Fraseo y Blues y neo soul. Incluyen guías por el ciclo de quintas, una línea de ocho compases en mayor y menor, dórico en semicorcheas, menor armónica vocal, enclosures en cada cambio, desarrollo de un motivo, blues de doce compases y acorde con respuesta.

### Evaluación de «Notas de la frase»

- Aporta cuando hay notas ajenas al acorde, porque propone una resolución y compara escalas. Si todas pertenecen al acorde repite lo que ya muestran el mástil y la franja. Se mantiene plegada. Candidata a pasar a la vista de análisis.

### Verificación y pendientes

- 134 pruebas, tipos y compilación de producción. Los ocho estudios se digitan en 12 tonalidades sin cambiar sus voicings. En Chromium se reprodujo el blues completo con retorno al inicio y se revisó la partitura a 375, 1440 y 1920 px, en tema claro y oscuro.
- Sin validar de oído con guitarra: las reglas de interpretación, el swing, la conducción de la base y los ocho estudios. Sin probar archivos Guitar Pro reales con las nuevas dinámicas.
- El catálogo inicial de V1 conserva frases breves en valores regulares. Siguiente paso de contenido: escribir estudios completos para esos capítulos y para los talleres.
- Siguiente paso de diseño: vista de práctica (mástil, lectura y transporte) y vista de análisis (tutor, funciones, escalas).

## 0.19 · Practicar y Analizar

- Cada ejemplo de una lección tiene dos vistas. Cambiar de vista conserva el ejemplo, la posición y la reproducción. La última elegida se recuerda y la inicial es Practicar.
- **Practicar:** consigna «Ahora tú», otros ejemplos, comparación A/B, compases, mástil, tablatura, partitura y, en los talleres, enlaces y respuesta. El tutor cede su ancho al mástil. Si hay una textura, variante o progresión activa, se indica con un acceso para cambiarla.
- **Analizar:** tutor completo, funciones de las notas, decisiones del intérprete, texturas, variantes, progresiones, diagramas y «Notas de la frase» abierta.
- Los pasos de introducción, Playground, FretJam y la improvisación final conservan su disposición.
- El aviso «Qué cambió» nombra las notas desde su acorde cuando difiere de la tonalidad, por ejemplo A♯ (3 de F♯7♭9) en La.

### Verificación y pendientes

- 134 pruebas, tipos y compilación de producción. En Chromium a 1440 × 900, con la cabecera de la lección desplazada, el mástil completo queda visible sobre el reproductor flotante. Se comprobó el cambio de vista durante la reproducción, el turno de respuesta de un taller y el ancho de 375 px sin desborde.
- En el móvil el mástil sigue por debajo de la primera pantalla. Falta probar en tablet física y con guitarra si las herramientas están en la vista esperada.

## 0.20 · Estudios completos en los capítulos de V1

- Veinte estudios originales de ocho compases, con tempo, estilo y consigna propios. Cubren las cuatro unidades de Pentatónicas y fraseo, las cuatro de Conducción de voces, seis de Intervalos y segunda voz y seis de Tríadas. Las tres unidades restantes de cada uno de estos dos últimos capítulos son de oído, conexión en el mástil o canciones.
- En cada unidad, «Otros ejemplos» permite elegir entre Ejemplo breve y Estudio completo. Los ejemplos originales de V1 no se modifican y siguen siendo el material de las etapas Comprender y Experimentar. Aplicar mantiene las canciones.
- Con el estudio elegido, «Ahora tú» muestra su consigna y no la del ejemplo breve.
- Las notas citadas en las consignas siguen la transposición y conservan el intervalo escrito (F en La menor pasa a E♭ en Sol menor). También en los talleres y en los ocho estudios de 0.18.

### Verificación y pendientes

- Cada estudio se realiza en 12 tonalidades sin cambiar sus voicings ni superar cuatro trastes de extensión, y todos sus compases se representan en la partitura. Una prueba exige que los acordes de tres notas y las llegadas largas pertenezcan al acorde cifrado.
- Los veinte se abrieron en Chromium sin errores. Se comprobó la reproducción, el cambio a Ejemplo breve, las etapas y la transposición de la consigna.
- Falta validarlos con guitarra: tempo, comodidad de las digitaciones e interés musical.
- Varios ejemplos originales de conducción bidireccional usan duraciones como 0,65 pulsos, sin figura convencional. En ellos la partitura remite a la tablatura.

## 0.21 · Estudios avanzados con técnicas escritas

### Contenido

- Quince estudios originales de 8 a 16 compases, uno por unidad en Desarrollo melódico y ritmo, Escalas sobre el dominante, El momento de resolver, Estructuras superiores y voicings, y Del motivo al solo. Incluyen un 5/4 dórico, un vals en menor, un blues menor de doce compases con bends, funk con palm mute y golpes apagados, balada en drop 2, tríadas superpuestas, sustitución tritonal y una melodía con tres armonizaciones. Navegación conserva sus ejemplos breves.
- En los talleres aparecen como «Estudio completo» junto a los cuatro ejemplos, que no cambian. Al elegirlo se pasa a la última etapa y «Ahora tú» muestra su consigna.

### Técnicas, digitación y lectura

- Un estudio puede indicar bend, bend con retorno, slide, hammer-on, pull-off, vibrato, palm mute, nota apagada y staccato. La digitación los tiene en cuenta: los ligados y slides comparten cuerda, y los bends van en las tres primeras cuerdas desde el traste 5.
- Si una tonalidad o región no admite todas las técnicas escritas, los bends pasan a la nota de llegada, se conserva la melodía y la lección lo avisa. Ocurre en 5 de las 12 tonalidades del blues menor con la región inicial.
- Con técnicas escritas, el intérprete solo añade acentos. A reproduce las notas solas y B las técnicas, explicadas por compás en Analizar.
- La partitura señala bends, vibrato, palm mute y notas apagadas. Los bends se leen en tonos (½, 1, 1½) también en la tablatura. Las funciones de las notas usan la altura de llegada del bend.
- La base acompaña compases de 3, 5 y 7 tiempos y dos acordes por compás.

### Móvil

- A 375 px, la vista Practicar compacta cabecera, etapas y ejemplos y pliega la consigna. El mástil empieza a 609 px en los talleres. El reproductor flotante todavía puede taparlo y se puede minimizar o acoplar.

### Verificación y pendientes

- 175 pruebas, tipos y compilación de producción. Los quince estudios se digitan en 12 tonalidades sin cambiar voicings. En la tonalidad original todos usan una mano de cuatro trastes y solo uno tiene un cambio de posición de más de dos trastes en menos de 0,3 s.
- Los quince se abrieron en Chromium sin errores. Se reprodujeron el funk y el 5/4 durante varios compases.
- Sin validar de oído con guitarra: interés musical, tempo, comodidad de los bends y base en 3/4 y 5/4. Sin probar en teléfono ni tablet físicos.

## 0.22 · Lectura guiada de los estudios avanzados

### Explicación con ejemplos

- Cada estudio avanzado se divide en tres pasajes. Cada pasaje explica por qué funciona, qué comparar y qué probar, y se escucha en tres versiones sobre el mismo mástil, al mismo tempo y en bucle: sin la idea, en el estudio y en otra aplicación. Son 54 pasajes y 108 ejemplos nuevos para los 18 estudios.
- El pasaje conserva la digitación que tiene en el estudio entero y las otras dos versiones se buscan en la misma zona. Las notas citadas siguen la transposición.
- Está en Practicar y en Analizar. En el móvil la explicación se pliega.
- Navegación del mástil tiene sus tres estudios: tríadas que suben por el mástil, arpegios enlazados por el ciclo de quintas y décimas con respuesta. Los seis talleres quedan completos.

### Pendientes resueltos

- **V1:** las explicaciones guardadas como contadores se leen como frases. Las notas sueltas de 0,65, 0,45 o 0,4 pulsos se escriben con la figura de su lugar en el compás, así que todos los ejemplos de V1 tienen partitura. Los originales no cambian.
- **Guitar Pro:** se respetan 6/8 y otros compases con denominador distinto de 4, la cejilla, la armadura, las repeticiones con casillas, los armónicos y dos voces por pista. La percusión se omite. No se siguen saltos como D.S. o Coda ni cambios de tempo.
- **Textos:** las notas citadas en el catálogo de capítulos avanzados siguen la tonalidad. «Blues en La» pasa a «Blues con tercera menor y mayor» porque se puede transportar.
- **Móvil:** el reproductor ocupa una fila y la línea de tiempo (76 px) y descansa sobre la navegación, que antes quedaba tapada.

### Verificación y pendientes

- Una prueba exige que cada nota citada en una explicación suene o pertenezca a los acordes del pasaje o de los dos compases anteriores. Otra realiza los ejemplos en 12 tonalidades sin cambiar voicings.
- La importación se probó con archivos GP7 generados por alphaTab. Falta probar archivos GP reales de otros programas y versiones.
- Sin validar de oído con guitarra ni en un teléfono físico. Los 28 estudios de 0.18 y 0.20 se cubren en 0.23.

## 0.23 · Lectura guiada en todos los estudios completos

- Los 28 estudios de 0.18 y 0.20 tienen la misma lectura que los avanzados: tres pasajes por estudio, con explicación, comparación y tarea, y tres versiones de cada pasaje. Son 84 pasajes y 168 ejemplos nuevos.
- En total, 46 estudios, 138 pasajes y 276 ejemplos de comparación.
- Séptimas, modos, fraseo y estilos ofrecen su estudio entre los ejemplos del taller. Al elegirlo se abre también la lectura guiada.
- Las mismas pruebas de 0.22 cubren los 46 estudios: notas citadas, 12 tonalidades, digitación y partitura.

### Pendiente

- Validar de oído y con guitarra los ejemplos, tempos y posturas.
- Probar archivos Guitar Pro reales y un teléfono físico.

## 0.24 · Despliegue en Jarvis

- V2 se publica en `fretlab.local` y sustituye a V1. Los comandos están en [DEPLOY.md](DEPLOY.md).
- Se conserva el flujo de V1: GitHub, construcción en el HP, prueba previa, cambio y restauración automática. Se guarda una sola imagen anterior.
- Los identificadores ya no usan `crypto.randomUUID`, que no existe en `http://fretlab.local`.
- V2 no incluye la API privada, el tutor de Jarvis ni la biblioteca de servidor de V1. Siguen en P2-04.

## 0.25 · Región, orden de lecciones, acordes, cromatismos y más estudios

### Corregido

- **Región:** del 5 al 10 queda del 5 al 10. El mapa es ancho, se dibuja arrastrando y también hay selectores de traste. Si una nota no cabe, sale solo esa nota y se avisa.
- **Tonalidad:** los fundamentos siguen la tonalidad de la lección.
- **Navegación:** botones Anterior y Siguiente en todas las lecciones, también entre capítulos. Atrás y Adelante del navegador recuperan el estado.
- **Improvisación:** dos columnas, con la configuración plegable a la izquierda y el mástil a la derecha.
- **Partitura:** trazo más fino y más espacio entre acordes.
- **Nombres de notas:** el mástil nombra cada nota según su acorde. Un °7 que sube se escribe con sostenido (C♯°7 hacia Dm7).

### Nuevo

- **Biblioteca de acordes** en Atlas, Playground y Consulta: acordes de 21 escalas y modos por sonoridad, disposición y grupo de cuerdas, dentro de la región elegida.
- **Consulta**, en la barra superior: origen de cada escala, acordes y 20 conceptos. «Más sobre esto» lleva desde cada lección a lo que se está tocando.
- **Tríadas por el mástil** sustituye a la herramienta CAGED: inversiones por grupo de cuerdas, en una zona, entre acordes y las cinco formas. Cerradas y abiertas.
- **Cromatismos y disminuidos de paso:** capítulo nuevo con 11 estudios.
- **Añadir**, en la barra de cada ejercicio: notas de paso, aproximación, doble cromatismo, enclosure o disminuido de paso. Las llegadas no se mueven.
- **99 estudios nuevos**, con cuatro ejemplos cada uno: tres escritos y un esqueleto derivado del primero. Desde el nivel 2, cada capítulo tiene 10 o más. Los originales no cambian.

### Verificación y pendientes

- Las pruebas realizan todos los ejemplos nuevos en 12 tonalidades y los recursos de color sobre todo el catálogo.
- Falta validar de oído y con guitarra los 99 estudios: música, tempos y posturas.
- Los estudios nuevos no tienen la lectura guiada por pasajes de 0.22 y 0.23.
- Falta probar en un teléfono físico.

## 0.26 · Intercambio modal, repertorio rehecho y navegación

### Corregido

- **Pantalla en blanco:** en 0.25, abrir un capítulo desde el índice podía vaciar la app, porque un hook se llamaba después de un `return`. `hooks.test.ts` impide que vuelva a ocurrir. Si una pantalla falla, el menú sigue visible y ofrece volver al índice.
- **Repertorio aplicado:** las cuatro etapas mostraban lo mismo, «Ahora tú» estaba vacío y muchos datos heredados de V1 eran erróneos: acordes corridos un compás por la anacrusa, melodías incompletas o repetidas. Se reescribió como 19 piezas de dominio público con cuatro etapas: melodía, llegadas, melodía con acordes y rearmonización. Se retiraron `pilot-repertoire.json`, los duplicados y los motivos de dos a cuatro compases.
- **Digitación:** dentro de un acorde, las cuerdas al aire ya no se mezclan con trastes agudos si hay otra forma.
- **Bajo de las texturas:** ya no sube hasta las voces superiores.
- **Nombres:** el diagrama de resoluciones sigue la tonalidad (A♭maj7, no G♯maj7) y los títulos de los ejemplos se transportan.
- **Tempo:** dos ejemplos con el mismo título compartían el tempo guardado.

### Nuevo

- **Intercambio modal**, capítulo del nivel 6: 14 estudios con cuatro ejemplos, de la idea de «una tónica, dos familias» a un solo con cuatro préstamos. Los tres primeros tienen estudio completo y lectura guiada (10 pasajes).
- **Mapa de acordes prestados**, en el capítulo y en Consulta: 14 préstamos desde mayor y desde menor, en cualquier tonalidad. Muestra de qué modo viene cada uno, qué notas cambian, cómo se usa, con qué escalas tocar y cómo suena en contexto.

### Verificación y pendientes

- Pruebas: 12 tonalidades para todos los ejemplos, acordes contra notas largas en el repertorio, y origen y escalas de cada préstamo.
- Navegador: todos los capítulos, estudios y etapas, y los accesos desde índice, objetivos, temas y Consulta, en escritorio y en ancho de móvil.
- Falta validar de oído y con guitarra las rearmonizaciones y los estudios nuevos.
- El progreso se guarda por posición: en Repertorio, las piezas cambiadas heredan la marca de la que ocupaba su lugar.

## 0.27 · Piloto «Por capas»

Un hilo para toda la app: qué notas tienes sobre este acorde y cuál puedes añadir. El enfoque se inspira en *Armonía en Capas*, de Pedro Bellora. Los textos, los ejercicios y el código son propios, y la lección cita la fuente.

### Nuevo

- **Capítulo «Por capas: una nota, dos, tres»**, el primero del nivel 1: 8 lecciones con cuatro ejercicios, para fundamental, tercera y quinta. Cada una se abre con «Ya tienes · Sumas · Qué cambia al oírlo».
- **Control de capas:** la misma frase con una, dos o tres notas por acorde, sobre blues, ii–V–I mayor y ii–V–i menor, en cinco zonas y doce tonalidades. Sustituye a la barra de región solo en este capítulo.
- **Mástil por capas:** muestra las notas disponibles del acorde que suena, con un color por función. Añadir una capa no mueve las notas anteriores.
- **Hilo conductor:** se elige una nota por acorde y la app añade adornos de la tríada o de la escala.
- **Improvisación restringida:** el mástil ofrece solo las notas de la capa, también sobre las canciones. La base sigue sonando al cambiar de capa o de zona.
- La portada y el objetivo «Empiezo desde cero» llevan a este capítulo. Los selectores de tonalidad escriben B♭ y no A♯.

### Verificación y pendientes

- `layers.test.ts` comprueba cada ejercicio en todas las combinaciones: notas de la capa, zona y tres cuerdas agudas.
- Falta probarlo con guitarra y decidir si el método ayuda. Si convence, siguen cuatríada, pentatónica, modos, bebop y cromática, y las tres frases de apertura en los demás capítulos.

## 0.28 · Una sola voz para toda la app

El piloto «Por capas» gustó y su manera de enseñar pasa a todos los capítulos. La guía está en `docs/VOZ.md`.

### Nuevo

- **Apertura propia en cada lección y paso:** «Ya tienes · Sumas · Qué cambia al oírlo», seguida de la explicación.
- **«Ahora tú» con recorrido:** un primer gesto, una pregunta con la respuesta guardada, una parada para comprobar el oído y un juego con una regla. Antes, más de cien lecciones repetían las mismas tres frases.
- **Improvisación:** cada lección propone su juego.
- **Textos reescritos:** intervalos, tríadas, pasos de fundamentos, cadencias y las lecciones más antiguas de los demás capítulos. Los de intervalos y tríadas ya no citan controles de la V1.
- **Estudios originales:** se conservan intactos y ganan una explicación cercana.
- Las notas citadas en las cadencias siguen ahora la tonalidad.

### Verificación y pendientes

- `narrative.test.ts` comprueba que cada lección tenga apertura, explicación y juego, que no se repitan y que las notas se transporten.
- Falta la lectura de quien estudia. La parada de la tercera etapa alterna tres textos comunes.
- Los textos internos de los estudios completos y del tutor de «Analizar» conservan su redacción.

## 0.29 · Para qué sirve cada acorde

- **Función en la tonalidad:** cada acorde de la biblioteca dice si es tónica, subdominante o dominante. En los modos señala los que llevan su nota propia y qué papel tienen en la escala madre.
- **Nota «Para qué sirve»:** cuándo se usa, adónde suele ir, en qué músicas aparece y en qué otras tonalidades funciona, con la escala para improvisar.
- **Inversiones:** cada grupo explica para qué conviene ese bajo.
- **Diagramas más grandes** y con más aire entre cuerdas, también en las tríadas de CAGED.
- `chord-functions.test.ts` comprueba las 21 escalas, 12 tonalidades y 9 sonoridades: las notas del acorde caben siempre en la escala propuesta.

## 0.30 · Portada y cuentas

- **Portada:** explica la app y deja probar la primera idea, una, dos o tres notas sobre un blues, con el mástil real. Las imágenes son capturas de la app en los dos temas. Una visita nueva empieza aquí; recargar conserva el sitio. El logotipo lleva a la portada y «Aprender», al índice.
- **Entrada con Google**, opcional. Cada persona tiene su avance, su biblioteca y sus ajustes, también en un ordenador compartido.
- **Avance sin cuenta:** al entrar, la app pregunta si lo que hay en el dispositivo es tuyo antes de sumarlo.
- Configuración y funcionamiento en [CUENTAS.md](CUENTAS.md).

### Verificación y pendientes

- El servidor, la unión de avances y el recorrido completo en el navegador se han probado con un Google simulado: dos personas, dos dispositivos, cambios a la vez, sin conexión y borrado de la cuenta.
- Falta probar con Google de verdad, que necesita una dirección pública y un cliente propio.

## 0.31 · Acordes fuera de la escala, tamaño y cuentas sencillas

- **Para qué sirve cada acorde, también fuera de la escala:** las mismas notas vistas desde otra tónica (Cm7 en C dórico es el ii de B♭ mayor), otras tonalidades, préstamos, dominantes secundarios, sustitutos y acordes de paso. Añade cómo llegar a él desde fuera y qué pasa al cambiarle una nota. Cada uso trae una progresión corta que se puede escuchar.
- **A− y A+** junto al modo oscuro: todo en pantalla entre el 90 y el 150 %. Se recuerda en cada dispositivo.
- **Títulos en una línea:** 13 lecciones tienen un nombre más corto. Los estudios originales conservan el suyo en los datos y muestran uno breve. Los pasos de introducción usan su nombre corto como título.
- **Entrada con usuario y contraseña**, con registro. Google queda en pausa hasta tener un dominio. Detalles en [CUENTAS.md](CUENTAS.md).
- **Guitarras grabadas de verdad:** la eléctrica limpia y la de jazz usan una Fender de FreePats, con toques firmes y suaves y dos tomas por nota. Hay una española de nylon nueva. Son CC0.
- **Motor de sonido:** la púa fuerte brilla más que la suave, la cuerda pierde brillo al sonar, las notas repetidas no son copias, los ataques caen a tiempo y la sala suena más natural.

### Pendientes

- La acústica de acero, la saturada, el bajo y el piano siguen siendo los de FluidR3.
- Escuchar los cambios de sonido con oído de guitarrista.

## 0.32 · Preparada para internet

- **`fretlab.online` desde Jarvis**, con un túnel de Cloudflare y HTTPS. Pasos en [DEPLOY.md](DEPLOY.md#en-internet).
- **Registro con invitación**, opcional. Los límites de intentos distinguen a cada visitante.
- **Copias de seguridad** de cuentas y avances, con restauración probada.
- **Protecciones** de los contenedores, la web y el túnel. Detalles en [SEGURIDAD.md](SEGURIDAD.md).

### Pendientes

- Activar el dominio en Cloudflare y abrir el túnel. `setup-tunnel.sh` no se ha ejecutado todavía.

## 0.33 · Registro con correo

- Quien crea una cuenta confirma su correo con un código de 6 cifras. Sustituye a la invitación cuando el correo está configurado. Detalles en [CUENTAS.md](CUENTAS.md).

### Pendientes

- Poner la contraseña de aplicación de Gmail en Jarvis y probar un envío real.
- Recuperar la contraseña por correo.

## 0.34 · En internet y con panel de usuarios

- La app responde en `https://fretlab.online` a través del túnel. El envío real de códigos por Gmail funciona.
- **Gestionar usuarios**, en el menú de la cuenta de quien administra: ver y borrar cuentas.

## 0.35 · Arquitectura pedagógica: un curso por relaciones

Sustituye al catálogo de siete niveles. Informe completo: [FRETLAB_PEDAGOGICAL_REFACTOR.md](FRETLAB_PEDAGOGICAL_REFACTOR.md).

- **Seis capas separadas** en `src/pedagogy`: contenido (los módulos de `src/units`, sin cambios de identidad), catálogo de lecciones con id estable (`lessons.ts`), secuencia en Capítulo 0 + 7 bloques y 42 capítulos (`sequence.ts`), rutas transversales (`routes.ts`), gramática de 10 principios (`grammar.ts`) y estado del estudiante (`progress.ts`). `src/curriculum.ts` y `src/course.ts` quedan como repositorio de contenidos.
- **Normas.** Una lección se nombra por su id, nunca por su posición. Los módulos de contenido solo crecen al final. Los prerrequisitos aconsejan y nunca bloquean. Visitar no es dominar: explorada, practicada, completada y comprobada se registran por separado en `fretlab.learn.progress`.
- **Capítulo 0** (`src/units/welcome.ts`, `components/Welcome.tsx`), eje armónico (`src/units/spiral.ts`, 15 lecciones con pieza final), base I–V–I por defecto en «Por capas».
- **Grados por quintas** (`pedagogy/degrees.ts`, `components/DegreeMap.tsx`) en lecciones, Atlas y Playground; **recursos por acorde** ordenados por compatibilidad (`pedagogy/scale-context.ts`, `components/ResourcePanel.tsx`).

### Pendientes

- Revisión musical humana de las 22 lecciones nuevas y de las piezas del eje armónico.
- El editor de progresiones no muestra todavía los grados por quintas propios.
- Comprobaciones con respuesta solo en las lecciones de la ruta de oído (entrenamiento auditivo).
