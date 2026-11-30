FROM node:22-alpine AS build
WORKDIR /usr/src/app
RUN corepack enable pnpm

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY frontend/package.json frontend/
RUN pnpm install --frozen-lockfile --filter frontend

COPY frontend frontend

ARG NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_PRICE_PER_NIGHT_CENTS=10000
ENV NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=${NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY} \
    NEXT_PUBLIC_PRICE_PER_NIGHT_CENTS=${NEXT_PUBLIC_PRICE_PER_NIGHT_CENTS} \
    NEXT_TELEMETRY_DISABLED=1
RUN pnpm --filter frontend build

FROM node:22-alpine AS production
WORKDIR /usr/src/app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

COPY --from=build --chown=node:node /usr/src/app/frontend/.next/standalone ./
COPY --from=build --chown=node:node /usr/src/app/frontend/.next/static ./frontend/.next/static
COPY --from=build --chown=node:node /usr/src/app/frontend/public ./frontend/public

USER node
EXPOSE 3000
CMD ["node", "frontend/server.js"]
