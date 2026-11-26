FROM node:22-alpine AS development

WORKDIR /usr/src/app

RUN corepack enable pnpm

COPY package.json ./
COPY pnpm-lock.yaml .

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm build reservations


FROM node:22-alpine AS production

ENV NODE_ENV=production

WORKDIR /usr/src/app

RUN corepack enable pnpm

COPY package.json ./
COPY pnpm-lock.yaml .

RUN pnpm install --prod --frozen-lockfile

COPY --from=development /usr/src/app/dist ./dist

USER node

CMD ["node", "dist/apps/reservations/main.js"]