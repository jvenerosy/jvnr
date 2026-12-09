# Site jvnr + les 4 sites témoins sous /exemples/<slug>/ : build Astro puis nginx.
# Coolify : build pack « Dockerfile », Base Directory = / (racine du dépôt : les démos sont construites
# avec le template de la racine), Dockerfile Location = /activite/Dockerfile, port exposé 80.
FROM node:24-alpine AS build
WORKDIR /repo
COPY package.json package-lock.json ./
RUN npm ci
COPY activite/package.json activite/package-lock.json activite/
RUN cd activite && npm ci
COPY . .
WORKDIR /repo/activite
# Tests du formulaire, build complet (démos + site), puis aucun lien interne cassé : bloquent le déploiement.
RUN npm test && npm run build && npm run test:links

FROM nginx:1.27-alpine
COPY activite/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/activite/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
