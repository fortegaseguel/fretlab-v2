# FretLab V2 — 0.3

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

- Aprender: cuatro pilotos, seis etapas, selección de región y transposición.
- Playground: exploración armónica y generación de materiales.
- FretJam: transporte, versiones no destructivas, voz superior y transposición.
- Biblioteca: almacenamiento local de materiales e importación experimental Guitar Pro por pista.

## Arquitectura

Material y Score forman el contrato de intercambio. Instrument comparte transporte y los componentes originales Fretboard, Notation (VexFlow) y Tablature. Los controles de cada espacio son independientes. No añadir renderizadores paralelos.

## Límites de esta iteración

Prototipo sin validación de compilación ni navegador en este entorno. El importador no conserva aún todas las articulaciones, repeticiones, voces, cambios de tempo, métricas complejas ni archivo binario original. El score se almacena localmente, no en Docker/Jarvis. El transporte utiliza síntesis básica y tempo fijo. Las versiones se conservan en memoria hasta guardarlas. El currículo completo, CAGED, backing tracks, mezcla multipista y operadores avanzados siguen pendientes.
