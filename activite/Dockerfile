# Image de production : build Astro puis service des fichiers statiques par nginx.
# Coolify : type de build « Dockerfile », port exposé 80.
# Contexte de build : le dossier activite/ (Coolify : « Base Directory » = /activite).
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Les tests (validation du formulaire, exemples) bloquent le déploiement s'ils échouent.
RUN npm test && npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
