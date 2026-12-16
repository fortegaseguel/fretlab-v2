# FretLab V2 — 0.8

Laboratorio de interpretación, armonía y desarrollo musical.

## Desarrollo local

Node.js 22 o superior.

```bash
npm install
npm test
npm run build
npm run dev
```

## Espacios

- Aprender: cuatro lecciones, doce ejercicios, seis etapas, preguntas de comprensión, selección de región y transposición.
- Playground: exploración armónica y generación de materiales.
- FretJam: transporte, versiones no destructivas, voz superior y transposición.
- Biblioteca: almacenamiento local de materiales e importación experimental Guitar Pro por pista.

## Arquitectura

Material y Score forman el contrato de intercambio. Instrument comparte transporte y los componentes originales Fretboard, Notation (VexFlow) y Tablature. Los controles de cada espacio son independientes. No añadir renderizadores paralelos.

## Límites de esta iteración

Prototipo sin validación de compilación ni navegador en este entorno. El importador no conserva aún todas las articulaciones, repeticiones, voces, cambios de tempo, métricas complejas ni archivo binario original. El score se almacena localmente, no en Docker/Jarvis. El transporte utiliza síntesis básica y tempo fijo. Las versiones se conservan en memoria hasta guardarlas. El currículo completo, CAGED, backing tracks, mezcla multipista y operadores avanzados siguen pendientes.

## Digitación y espacio de trabajo

El motor prioriza extensión compacta y continuidad de posición sobre cuerdas adyacentes. Por defecto admite una diferencia máxima de tres trastes pisados; las cuerdas al aire no cuentan en la extensión. El espacio de estudio y FretJam comparten columnas redimensionables y componentes instrumentales. Las métricas son aproximaciones geométricas, no una asignación anatómica de dedos.

## Workspace 0.5

Tema oscuro por defecto y selector claro/oscuro persistente. Región gráfica con arrastre, extremos independientes y desplazamiento. Paneles de mástil, tablatura y partitura independientes, con enfoque y visibilidad persistente. Playground comparte el Workbench y agrega exploración CAGED mayor con formas transportables. Compilación y comportamiento de puntero pendientes de validación local.

## Profundización de estudios

Región lateral plegable, interfaz compacta y variantes de los cuatro estudios: combinación de intervalos por ataque, dirección de armonización, calidad e inversión de tríadas, conducción por distancia mínima, aislamiento de voces y motivos pentatónicos. Todas las variantes se convierten en el modelo compartido antes de resolver digitación. El aislamiento de armonía en un ataque sin armonización conserva la melodía. El optimizador de conducción minimiza distancia de alturas antes de optimizar digitación; todavía no resuelve ambas simultáneamente.

## Generación regional y entrenamiento auditivo

El generador usa un conjunto de intervalos diatónicos, longitud, tonalidad, contorno y restricciones de región/cuerdas; comprueba cobertura y realizabilidad antes de entregar el score. Las políticas de salto son automática, obligatoria para dobles notas o contigua. Se agrega referencia A reproducible y preguntas auditivas para las cuatro lecciones. La síntesis sigue siendo básica y la evaluación auditiva no detecta la ejecución física. Las pruebas y la interfaz requieren validación local.

## Programa maestro

[Roadmap y criterios de aceptación](docs/ROADMAP.md). El visor de acordes usa compases del score y distingue armonía pedagógica e inferida. Los acordes escritos aún requieren adaptación del importador. La base y metrónomo son síntesis iniciales, no la recuperación completa del sampler original. No se ha ejecutado la suite ni verificado el navegador en esta revisión.
