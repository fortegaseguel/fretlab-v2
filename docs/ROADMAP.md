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
