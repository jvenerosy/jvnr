# Site jvnr + les 4 sites témoins sous /exemples/<slug>/ : build Astro puis micro-serveur Node 24.
# Coolify : build pack « Dockerfile », Base Directory = / (racine du dépôt : les démos sont construites
# avec le template de la racine), Dockerfile Location = /activite/Dockerfile, port exposé 3000.
# Variables d'environnement Coolify : TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (optionnel : FORM_TOKEN_SECRET, ALLOWED_ORIGIN).
FROM node:24-alpine AS build
WORKDIR /repo
COPY package.json package-lock.json ./
RUN npm ci
COPY activite/package.json activite/package-lock.json activite/
RUN cd activite && npm ci
COPY . .
WORKDIR /repo/activite
# Tests (formulaire, réécriture, serveur), build complet (démos + site), liens internes et contrôles SEO/GEO : bloquent le déploiement.
RUN npm test && npm run build && npm run test:links && npm run test:seo

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY --from=build /repo/activite/package.json ./
COPY --from=build /repo/activite/server.mjs ./
COPY --from=build /repo/activite/src/config.ts ./src/config.ts
COPY --from=build /repo/activite/src/demos.ts ./src/demos.ts
COPY --from=build /repo/activite/src/lib/contact.ts ./src/lib/contact.ts
COPY --from=build /repo/activite/src/data/contenu.ts ./src/data/contenu.ts
COPY --from=build /repo/activite/dist ./dist
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s CMD wget -q -O /dev/null http://127.0.0.1:3000/ || exit 1
CMD ["node", "server.mjs"]
