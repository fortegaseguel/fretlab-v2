# FretLab V2

Laboratorio de interpretación, armonía y desarrollo musical.

## Desarrollo local

Requiere Node.js 22 o superior.

```bash
npm install
npm run dev
````

## Verificación

```bash
npm test
npm run build
```

## Prototipo 0.1

- Estudio guiado de terceras y sextas en Do mayor.
- Escucha de ambas voces mediante síntesis Web Audio.
- Mástil, tablatura orientativa y progreso local.
- Importación experimental de partituras Guitar Pro con alphaTab.

## Limitaciones

La asignación de digitaciones es independiente para cada nota y aún no garantiza ejecución simultánea en una guitarra. La síntesis no emula una guitarra real. La importación y la compilación requieren validación local. No hay backend ni sincronización de progreso.
