FROM node:24.23.0-bookworm

WORKDIR /app

RUN chown node:node /app

USER node

COPY --chown=node:node package.json package-lock.json ./

RUN PRISMA_SKIP_POSTINSTALL_GENERATE=true npm ci --include=dev

COPY --chown=node:node tsconfig.json tsconfig.typecheck.json nodemon.json prisma.config.ts ./
COPY --chown=node:node prisma ./prisma
COPY --chown=node:node src ./src

EXPOSE 4000

CMD ["npm", "run", "dev"]
