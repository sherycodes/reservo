FROM node:22-alpine AS development

WORKDIR /usr/src/app

RUN corepack enable pnpm

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/payments/package.json apps/payments/

RUN pnpm install --frozen-lockfile

COPY tsconfig.json nest-cli.json rspack.config.js ./
COPY apps/payments apps/payments
COPY libs libs

RUN pnpm build payments


FROM node:22-alpine AS production

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /usr/src/app

RUN corepack enable pnpm

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --prod --frozen-lockfile

COPY --from=development /usr/src/app/dist ./dist

USER node

CMD ["node", "dist/apps/payments/main.js"]
