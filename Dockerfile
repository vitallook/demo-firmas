FROM node:24.11.0-alpine AS base

# https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine
RUN apk add --no-cache libc6-compat

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable pnpm && corepack install -g pnpm@10.20.0

COPY . /app
WORKDIR /app

#########################################
# Prepara las dependencias de producción
#########################################
FROM base AS prod-deps
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --prod --frozen-lockfile

########################
# Compila la aplicación
########################
FROM base AS builder
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

ARG NEXT_PUBLIC_INFURA_API_KEY
ARG NEXT_PUBLIC_PROJECT_ID
ARG NEXT_PUBLIC_APP_DOMAIN

ENV NEXT_PUBLIC_INFURA_API_KEY ${NEXT_PUBLIC_INFURA_API_KEY}
ENV NEXT_PUBLIC_PROJECT_ID ${NEXT_PUBLIC_PROJECT_ID}
ENV NEXT_PUBLIC_APP_DOMAIN ${NEXT_PUBLIC_APP_DOMAIN}

RUN pnpm build

####################################
# Copia y ejecuta a la imagen final
####################################
FROM base AS runner

RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

WORKDIR /app

COPY --from=builder /app/next.config.ts /app/next.config.ts
COPY --from=builder /app/public /app/public
COPY --from=builder --chown=nextjs:nodejs /app/.next /app/.next
COPY --from=prod-deps /app/node_modules /app/node_modules
COPY --from=builder /app/package.json /app/package.json

USER nextjs

EXPOSE 3000

ENV NEXT_TELEMETRY_DISABLED 1
CMD [ "pnpm", "start" ]
