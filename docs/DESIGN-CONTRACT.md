# Contrato de recuperación de diseño V2

## Fuentes vinculantes
Repositorio original fortegaseguel/fretlab:
- apps/web/src/features/intervals/terceras-sextas-leccion-v12.html
- apps/web/src/features/learning/pilot-guides.ts
- apps/web/src/styles/design-tokens.css
- docs/integracion-pilotos.md
- docs/pedagogical-traceability.md
- docs/product-contract.md
- docs/FretLab-plan-implementacion.md

El HTML funcional es referencia de comportamiento, composición y densidad, no una invitación a redibujar desde cero. La guía visual inicial Studio Editorial y los tokens recuperados deben contrastarse con las capturas originales; no afirmar fidelidad sin dicha comparación. No incorporar otro renderer ni iframe como sustituto del motor común.

## Experiencia objetivo
Aprender guía con narrador permanente, demostración, práctica y aplicación. Playground experimenta con libertad; FretJam parte de una pieza, ofrece oportunidades localizadas y transformaciones reversibles. Biblioteca conserva fuentes y versiones. Controles secundarios plegables, tres columnas, instrumento protagonista, acorde activo, transporte accesible, modo TV y tema persistente.

## Arquitectura del curso (desde 0.35)
Aprender recorre un Capítulo 0 y siete bloques; cada lección tiene un id estable y declara problema, lo que reutiliza, la capacidad nueva, su aplicación y sus relaciones (rutas y principio). La información se revela de forma progresiva: la ficha «Por qué esta lección» y el principio van plegados, y el mapa de grados y los recursos por acorde viven en Analizar. Los prerrequisitos solo aconsejan. Detalle en ROADMAP 0.35.

## Pilotos
Las nueve perspectivas originales de intervalos y nueve de tríadas están en src/pilot-guides.ts. Recuperar cada actividad, no solo sus textos. La conducción de voces y pentatónica mantienen sus familias; no ampliar catálogo mientras los pilotos sigan incompletos.
Referencia de musicalidad: Amazing Grace, arreglo de Zenope, como estándar de intención, fraseo, armonía y conducción, no copiar un arreglo no suministrado.

## Aceptación
- Comparar capturas de referencia y V2 a igual resolución (escritorio, TV y móvil).
- Cada perspectiva tiene objetivo, ejemplo audible, controles pertinentes, consigna, comprobación y aplicación musical.
- Repertorio conocido con fuente y ritmo identificados; original y adaptación diferenciados.
- Cuerdas/posiciones ejecutables, economía física, intervalos y contexto armónico correcto.
- Sin duplicar score, mástil, tab, partitura y transporte.
- Build, tests, navegación, audio y revisión musical humana.
- Ninguna perspectiva se marca completa por recuperar solo la guía.

## Estado de esta corrección
Tokens originales y narrador recuperados. La navegación de perspectivas consulta guías, pero no implementa aún todas sus actividades. La fidelidad exacta a la primera guía visual no está verificada; faltan capturas originales comparables. No declarar versión completa. Prioridad siguiente: equivalencia funcional y visual del piloto de intervalos antes de nuevas funciones.
