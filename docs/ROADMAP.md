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
- Catálogo en siete niveles (`src/curriculum.ts`). Cada capítulo existente vive en un solo nivel; cada tema de la especificación se declara disponible, parcial o pendiente, con enlace al capítulo o a la herramienta donde existe. El estado describe contenido, no aprendizaje verificado. El nivel 2 aún no tiene capítulo propio.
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
