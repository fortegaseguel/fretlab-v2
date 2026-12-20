# Seguridad

La idea: que sea difícil entrar en FretLab y que, si alguien entra, no pueda pasar de ahí al resto de Jarvis ni a la red de casa.

| Capa | Qué hace | Dónde |
| --- | --- | --- |
| Entrada | Túnel de salida: ningún puerto abierto en el router. Solo se publica FretLab | `deploy/setup-tunnel.sh` |
| Túnel | Usuario propio sin permisos; no alcanza la red de casa | `deploy/systemd/fretlab-tunnel.service` |
| Web | Solo ejecuta código propio (CSP), límite de peticiones a `/api/`, HTTPS obligatorio desde internet | `deploy/nginx.conf` |
| Cuentas | Correo confirmado o invitación, límites de intentos, contraseñas con scrypt, cookies que la página no lee | `server/app.mjs` |
| Contenedores | Solo lectura, permisos mínimos, límite de memoria y procesos | `compose.yaml` |
| Cortafuegos | Los contenedores contestan, pero no inician conexiones: ni a la red, ni a Jarvis, ni a internet. Única excepción: las cuentas envían correo (puerto 465) | `deploy/fretlab.nft` |
| Parches | Cada lunes se reconstruye la versión publicada con las imágenes base al día. No publica cambios nuevos de `main` | `fretlab-refresh.timer` |
| Copias | Cada noche | `fretlab-backup.timer` |

## Instalar

En Jarvis, dentro de `/data/Projects/fretlab-v2`, después de publicar. Se puede repetir:

```
./deploy/harden.sh
```

## Comprobar

```
systemctl list-timers 'fretlab-*'
sudo nft list table inet fretlab
docker compose exec web wget -T 4 -O /dev/null http://192.168.2.103:8123
```

La última tiene que fallar: es FretLab intentando llegar a Home Assistant.

## Cloudflare

Web Analytics intenta añadir a la página un código de medición. La política de contenido lo bloquea y solo deja un aviso en la consola. Para quitar el aviso, se desactiva en Cloudflare, en «Web Analytics».

## Lo que no cubre

- Es una protección de FretLab, no de todo Jarvis. Los demás servicios siguen visibles en la red de casa.
- El SSH de Jarvis acepta contraseña además de clave. No sale a internet, pero conviene dejar solo la clave.
- Cloudflare descifra el tráfico antes de enviarlo a Jarvis.
- Las copias están en el mismo equipo.
