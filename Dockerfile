# Version de Node.js utilisée pour toutes les étapes.
ARG NODE_VERSION=24

# ==========================================
# ETAPE 1 : INSTALLATION DES DEPENDANCES
# ==========================================
FROM node:${NODE_VERSION}-alpine AS dependencies

WORKDIR /app

RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --frozen-lockfile


# ==========================================
# ETAPE 2 : CONSTRUCTION DE L'APPLICATION
# ==========================================
FROM node:${NODE_VERSION}-alpine AS build

WORKDIR /app

RUN corepack enable

# Adresse de l'API intégrée au frontend pendant la compilation.
ARG NEXT_PUBLIC_API_URL=https://api.example.invalid

ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=dependencies /app/node_modules ./node_modules

COPY . .

RUN mkdir -p public && pnpm build


# ==========================================
# ETAPE 3 : IMAGE FINALE DE PRODUCTION
# ==========================================
FROM node:${NODE_VERSION}-alpine AS final

WORKDIR /app

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
ENV NEXT_TELEMETRY_DISABLED=1

# Récupération du serveur autonome généré par Next.js.
COPY --from=build /app/.next/standalone ./

# Récupération des fichiers statiques.
COPY --from=build /app/.next/static ./.next/static

# Récupération des images et autres fichiers publics.
COPY --from=build /app/public ./public

# L'application s'exécutera avec un utilisateur non privilégié.
RUN chown -R node:node /app

USER node

EXPOSE 3000

CMD ["node", "server.js"]
