# Cuentas y avance

Sin cuenta, el avance vive en el navegador. Con cuenta, vive además en el servidor y sigue a cada persona.

## Usuario y contraseña

Se crea la cuenta desde «Entrar», con un usuario (3 a 24 letras, números, puntos o guiones), un correo y una contraseña de 8 caracteres o más. Llega un código de 6 cifras al correo y se escribe en la página. Mayúsculas y minúsculas valen lo mismo en el usuario y en el correo.

- El código vale 15 minutos, cinco intentos y una sola cuenta. Se piden como mucho 3 para un mismo correo y 10 desde una misma dirección cada cuarto de hora, y 200 al día entre todos.
- Si el correo ya tiene cuenta, la página responde lo mismo y el mensaje le recuerda su usuario a quien lo recibe.
- Practicar sin cuenta sigue siendo posible.

### El correo que envía los códigos

Los envía una cuenta de Gmail con una contraseña de aplicación:

1. La cuenta de Google necesita la verificación en dos pasos.
2. En [Contraseñas de aplicaciones](https://myaccount.google.com/apppasswords), crear una llamada «FretLab». Son 16 letras.
3. Desde el notebook, `ssh -t jarvis /data/Projects/fretlab-v2/deploy/setup-mail.sh`. Pide las dos cosas, envía un correo de prueba y solo entonces las guarda en `.env` de Jarvis.

Quien se registre verá esa dirección como remitente. Para dejar de usarla, se borra la contraseña en la misma página de Google.

Sin correo configurado, el registro pide el código de `FRETLAB_INVITE_CODE`, y sin ninguno de los dos queda abierto a cualquiera.

### Gestionar usuarios

Quien administra ve «Gestionar usuarios» en el menú de su cuenta: la lista de cuentas, con su correo, desde cuándo están y cuándo guardaron algo por última vez, y un botón para borrar cada una. Al borrar una cuenta, su usuario y su correo quedan libres.

Administra la cuenta que haya confirmado con un código el correo de `FRETLAB_ADMIN_EMAIL`. Sin esa línea en `.env`, es el Gmail que envía los códigos. No hay otra contraseña ni otra página.

### Otros detalles

- Todavía no hay recuperación automática de la contraseña. Para poner una contraseña nueva, en Jarvis:

  ```
  cd /data/Projects/fretlab-v2
  docker compose exec accounts node /srv/fretlab/reset-password.mjs USUARIO
  ```

  También cierra las sesiones abiertas de esa persona.
- Tras 8 fallos con un usuario desde una dirección, 40 desde todas, o 30 de una dirección con cualquier usuario, hay que esperar un cuarto de hora. Desde una misma dirección se crean como mucho 10 cuentas en ese tiempo.
- En `http://fretlab.local` la contraseña viaja por la red de casa sin cifrar. Usa una que no tengas en otros sitios. En la dirección pública va cifrada. Las cuentas son las mismas en las dos direcciones, pero se entra en cada una por separado.

## Entrada con Google, en pausa

El código está listo y probado con un Google simulado. Se activa al publicar la app en un dominio, con los pasos de abajo.

Sin estos pasos no aparece el botón de Google. Una cuenta de Google y una de usuario y contraseña son cuentas distintas: todavía no se pueden unir.

1. **Una dirección pública con HTTPS.** Google no acepta `http://fretlab.local`: solo direcciones `https://` de un dominio público, o `localhost`. Se prepara con los pasos de [DEPLOY.md](DEPLOY.md#en-internet).
2. **Un cliente de Google.** En [Google Cloud Console](https://console.cloud.google.com/auth/clients), crea un cliente OAuth de tipo «Aplicación web» con esta URI de redirección:
   `https://TU-DIRECCION/api/auth/callback`
   Mientras la pantalla de consentimiento esté en modo de prueba, solo entran las personas que añadas como usuarios de prueba.
3. **Tres líneas en `/data/Projects/fretlab-v2/.env` de Jarvis.** El archivo no está en Git y el secreto no debe salir de ahí.

   ```
   FRETLAB_PUBLIC_URL=https://TU-DIRECCION
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   ```

4. El servicio de cuentas solo puede enviar correo. Google necesita además el puerto 443: hay que permitirlo en `deploy/fretlab.nft` para `fretlab-mail` y repetir `./deploy/harden.sh`.
5. Publicar de nuevo con `npm run deploy:jarvis`.

Cada dirección tiene su propio almacenamiento en el navegador. Lo practicado sin cuenta en `fretlab.local` no aparece al abrir la dirección pública.

## Cómo funciona

- `server/` es un servicio de Node sin dependencias, con SQLite en el volumen `accounts`. Usa la misma imagen que la web y solo se llega a él por `/api/`.
- Guarda el usuario, el correo, el avance y la contraseña derivada con scrypt, nunca la original. Con Google guardaría nombre, correo e identificador. De la sesión guarda solo un resumen criptográfico; la cookie no se puede leer desde la página.
- `src/account.ts` cambia lo que hay en el navegador cuando cambia la persona. Al cerrar sesión no queda nada suyo en ese dispositivo.
- `src/sync.ts` une los cambios de dos dispositivos: los pasos practicados solo se suman, las piezas se unen una a una y en los ajustes gana el último cambio.
- Si no hay conexión, se sigue practicando y el avance se envía después.

## En el notebook

`npm run accounts` arranca el servicio y `npm run dev` lo encuentra. Para probar la entrada con un cliente real, añade `http://localhost:5173/api/auth/callback` al cliente de Google y usa `PUBLIC_URL=http://localhost:5173`.

## Copia de seguridad

Todo está en el volumen `fretlab-v2_accounts`. `docker compose down -v` lo borra.

`deploy/backup.sh` guarda una copia completa en `/data/backups/fretlab-v2` sin parar el servicio, comprueba que se puede leer y conserva las 30 últimas. El temporizador `fretlab-backup.timer` la hace cada noche a las 4:15 ([SEGURIDAD.md](SEGURIDAD.md)).

La copia vive en el mismo equipo: protege de un error, no de perder Jarvis. Contiene los avances y las contraseñas derivadas, así que no debe ir a un sitio público.

Para restaurar una, en `/data/Projects/fretlab-v2`. Sustituye todo lo que haya ahora:

```
docker compose stop accounts
docker run --rm -i -u nginx -v fretlab-v2_accounts:/data --entrypoint sh fretlab-v2:local \
  -c 'rm -f /data/fretlab.db-wal /data/fretlab.db-shm && cat > /data/fretlab.db' < COPIA.db
docker compose start accounts
```
