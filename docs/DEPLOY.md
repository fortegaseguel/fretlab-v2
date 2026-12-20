# Despliegue de FretLab V2 en Jarvis

FretLab V2 se publica en `http://fretlab.local/` desde el HP `hermes-HP-ProDesk-400-G5-SFF`. Nginx sirve la web en un contenedor y otro guarda las cuentas y el avance ([CUENTAS.md](CUENTAS.md)). Sin cuenta, el progreso y la biblioteca viven en cada navegador.

## Publicar

Con los commits ya subidos a GitHub, desde el notebook:

```bash
npm run deploy:jarvis
```

Publica `main`. Para publicar otra rama:

```bash
./deploy/deploy-to-jarvis.sh feat/mi-rama
```

En el propio HP, dentro de `/data/Projects/fretlab-v2`, se usa `./deploy/update-from-github.sh [rama]`.

## Qué hace

1. Comprueba el equipo, el repositorio y que no haya cambios locales. Impide dos despliegues a la vez.
2. Descarga la rama de GitHub y construye la imagen en el HP. La versión publicada sigue funcionando.
3. Prueba la imagen en un contenedor temporal: salud, revisión y acceso a todos los archivos.
4. Cambia a la versión nueva y comprueba que `/version.json` tenga el commit esperado.
5. Si el cambio falla, restaura la versión anterior. En la primera publicación, vuelve a arrancar V1.

Solo se conservan la imagen actual y la anterior (`fretlab-v2:previous`).

## Comprobar

```bash
curl -fsS http://fretlab.local/version.json
```

## Volver a la versión anterior

En el HP, dentro de `/data/Projects/fretlab-v2`:

```bash
docker image tag fretlab-v2:previous fretlab-v2:local && docker compose up -d --no-build --wait
```

## Configuración

- `.env` en el HP fija `FRETLAB_BIND_IP=0.0.0.0` y `FRETLAB_PORT=80`. Se crea en el primer despliegue y después no se toca. Sin `.env`, Compose publica solo en `127.0.0.1:8090`.
- `fretlab.local` lo anuncia la unidad `fredlab-mdns.service`, que ejecuta `deploy/publish.py`. El nombre histórico de la unidad es `fredlab`.
- El navegador trata `http://fretlab.local` como contexto no seguro. No se pueden usar `crypto.randomUUID`, AudioWorklet ni otras funciones que exigen HTTPS.

## En internet

La app sigue en Jarvis. Un túnel de Cloudflare (`cloudflared`) sale desde allí y trae las visitas del dominio por HTTPS, sin abrir puertos del router.

- El túnel entra por el puerto `127.0.0.1:8091`, distinto del de casa y solo accesible desde el propio Jarvis. Solo ahí se confía en la dirección del visitante que indica Cloudflare.
- `http://` y `www.` llevan a la dirección principal. `http://fretlab.local` sigue funcionando en casa.

Pasos, una sola vez, con las protecciones de [SEGURIDAD.md](SEGURIDAD.md) ya instaladas:

1. En Cloudflare, añadir `fretlab.online` con el plan gratuito. En Namecheap, en «Nameservers», elegir «Custom DNS» y poner los dos que indique Cloudflare. Esperar a que el dominio aparezca como activo.
2. Publicar con `npm run deploy:jarvis` y configurar el correo del registro ([CUENTAS.md](CUENTAS.md#el-correo-que-envía-los-códigos)).
3. En Jarvis, `cloudflared tunnel login`. Muestra una dirección: se abre, se entra en Cloudflare y se elige el dominio.
4. En Jarvis, `./deploy/setup-tunnel.sh fretlab.online`. Se detiene si el registro está abierto a cualquiera.

Para cerrar la puerta a internet sin tocar lo demás: `sudo systemctl disable --now fretlab-tunnel`.
