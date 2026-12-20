FROM node:22-alpine AS build
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY tsconfig.json vite.config.ts index.html ./
COPY public/ ./public/
COPY src/ ./src/
ARG FRETLAB_REVISION=development
RUN npm run build && printf '{"application":"FretLab V2","revision":"%s"}\n' "$FRETLAB_REVISION" > dist/version.json

FROM nginx:stable-alpine
# The same image serves the page and, with another command, keeps the accounts.
RUN apk add --no-cache nodejs && node -e 'require("node:sqlite")' && install -d -o nginx -g nginx /data
COPY server/app.mjs server/main.mjs server/mail.mjs server/reset-password.mjs server/backup.mjs /srv/fretlab/
COPY --chmod=644 deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --chmod=755 deploy/healthcheck.sh /usr/local/bin/fretlab-healthcheck
COPY --from=build /build/dist/ /usr/share/nginx/html/
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --start-interval=1s --retries=3 \
  CMD /usr/local/bin/fretlab-healthcheck
