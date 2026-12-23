# Novedades de la beta

Las personas que prueban la beta ven lo nuevo en dos sitios:

- **La barra del inicio**: los titulares de la semana más reciente pasan corriendo. Solo informa.
- **La campana de la barra superior**: todas las novedades, como notificaciones. Las no leídas llevan un punto y suman en el contador. Al pinchar una se marca como leída y te lleva a ese sitio. Lo leído se guarda con la cuenta, así que te sigue de un dispositivo a otro.

## Dónde se escriben

En `src/news.ts`, en la lista `news`. Va una entrada por semana, con la más nueva primero:

```ts
{
  week: "2026-12-28", // el lunes de esa semana
  items: [
    {
      title: "Título corto, menos de 60 caracteres",
      text: "Qué es y qué puedes hacer con ello, de tú. Menos de 200 caracteres.",
      link: { lesson: ["cadences", "El círculo de quintas en grados"] },
    },
  ],
},
```

`link` puede tener una sola de estas formas:

| Forma                                        | Abre                                                                   |
| -------------------------------------------- | ---------------------------------------------------------------------- |
| `lesson: [capítulo, título exacto]`          | Esa lección                                                            |
| `chapter: "interchange"`                     | El capítulo                                                            |
| `space: "library"`                           | Uno de los espacios: `study`, `playground`, `jam`, `atlas` o `library` |
| `tool: "position"`                           | Un taller de Playground                                                |
| `reference: { tab: "maps", view: "circle" }` | Consulta en esa pestaña                                                |

Además puedes añadir `prefs` para que el sitio se abra en la vista correcta, por ejemplo `prefs: { "scales.kind": "blues" }`. Si una novedad no tiene adónde ir, deja `link` fuera.

## Cuándo

Cada vez que se publica una mejora que la gente vaya a notar, se añade su línea a la semana en curso. Si la semana todavía no existe, se crea con su lunes. No hay que anotar los arreglos internos ni lo que solo toca a las cuentas o al servidor.

`src/news.test.ts` comprueba lo siguiente:

- que cada semana empiece en lunes y estén en orden;
- que los textos no pasen del largo indicado;
- que cada enlace lleve a una lección, un capítulo, un espacio o un taller que exista.

La voz es la de `docs/VOZ.md`.
