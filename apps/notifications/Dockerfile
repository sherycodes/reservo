FROM node:22-alpine AS development

WORKDIR /usr/src/app

RUN corepack enable pnpm

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/notifications/package.json apps/notifications/

RUN pnpm install --frozen-lockfile

COPY tsconfig.json nest-cli.json rspack.config.js ./
COPY apps/notifications apps/notifications
COPY libs libs

RUN pnpm build notifications


FROM node:22-alpine AS production

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /usr/src/app

RUN corepack enable pnpm

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --prod --frozen-lockfile

COPY --from=development /usr/src/app/dist ./dist

USER node

CMD ["node", "dist/apps/notifications/main.js"]
