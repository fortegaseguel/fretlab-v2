# Cuentas y avance

Sin cuenta, el avance vive en el navegador. Con cuenta, vive además en el servidor y sigue a cada persona.

## Usuario y contraseña

Cualquiera que llegue a la app puede crear su cuenta desde «Entrar». Pide un usuario (3 a 24 letras, números, puntos o guiones) y una contraseña de 8 caracteres o más. Mayúsculas y minúsculas valen lo mismo en el usuario.

- No pide correo, así que no hay recuperación automática. Para poner una contraseña nueva, en Jarvis:

  ```
  cd /data/Projects/fretlab-v2
  docker compose exec accounts node /srv/fretlab/reset-password.mjs USUARIO
  ```

  También cierra las sesiones abiertas de esa persona.
- Tras 8 fallos con un usuario, o 30 desde una misma dirección, hay que esperar un cuarto de hora. Desde una misma dirección se crean como mucho 10 cuentas en ese tiempo.
- En `http://fretlab.local` la contraseña viaja por la red de casa sin cifrar. Usa una que no tengas en otros sitios. Antes de abrir la app a internet hace falta HTTPS.

## Entrada con Google, en pausa

El código está listo y probado con un Google simulado. Se activa al publicar la app en un dominio, con los pasos de abajo.

Sin estos pasos no aparece el botón de Google. Una cuenta de Google y una de usuario y contraseña son cuentas distintas: todavía no se pueden unir.

1. **Una dirección pública con HTTPS.** Google no acepta `http://fretlab.local`: solo direcciones `https://` de un dominio público, o `localhost`. La dirección tiene que llegar al puerto 80 de Jarvis. `cloudflared` ya está instalado allí, sin ningún túnel activo.
2. **Un cliente de Google.** En [Google Cloud Console](https://console.cloud.google.com/auth/clients), crea un cliente OAuth de tipo «Aplicación web» con esta URI de redirección:
   `https://TU-DIRECCION/api/auth/callback`
   Mientras la pantalla de consentimiento esté en modo de prueba, solo entran las personas que añadas como usuarios de prueba.
3. **Tres líneas en `/data/Projects/fretlab-v2/.env` de Jarvis.** El archivo no está en Git y el secreto no debe salir de ahí.

   ```
   FRETLAB_PUBLIC_URL=https://TU-DIRECCION
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   ```

4. Publicar de nuevo con `npm run deploy:jarvis`.

Cada dirección tiene su propio almacenamiento en el navegador. Lo practicado sin cuenta en `fretlab.local` no aparece al abrir la dirección pública.

## Cómo funciona

- `server/` es un servicio de Node sin dependencias, con SQLite en el volumen `accounts`. Usa la misma imagen que la web y solo se llega a él por `/api/`.
- Guarda el usuario, el avance y la contraseña derivada con scrypt, nunca la original. Con Google guardaría nombre, correo e identificador. De la sesión guarda solo un resumen criptográfico; la cookie no se puede leer desde la página.
- `src/account.ts` cambia lo que hay en el navegador cuando cambia la persona. Al cerrar sesión no queda nada suyo en ese dispositivo.
- `src/sync.ts` une los cambios de dos dispositivos: los pasos practicados solo se suman, las piezas se unen una a una y en los ajustes gana el último cambio.
- Si no hay conexión, se sigue practicando y el avance se envía después.

## En el notebook

`npm run accounts` arranca el servicio y `npm run dev` lo encuentra. Para probar la entrada con un cliente real, añade `http://localhost:5173/api/auth/callback` al cliente de Google y usa `PUBLIC_URL=http://localhost:5173`.

## Copia de seguridad

Todo está en el volumen `fretlab-v2_accounts`. `docker compose down -v` lo borra.
