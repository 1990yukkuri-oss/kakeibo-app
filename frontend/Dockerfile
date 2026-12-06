FROM node:24.23.0-bookworm

WORKDIR /app

RUN chown node:node /app

USER node

ENV NEXT_TELEMETRY_DISABLED=1

COPY --chown=node:node package.json package-lock.json ./

RUN npm ci --include=dev

COPY --chown=node:node next.config.ts postcss.config.mjs eslint.config.mjs tsconfig.json ./
COPY --chown=node:node src ./src

EXPOSE 3000

CMD ["npm", "run", "dev"]