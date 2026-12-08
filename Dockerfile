FROM node:22-bookworm-slim AS base
WORKDIR /app
RUN chown node:node /app
USER node

FROM base AS development
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci
COPY --chown=node:node drizzle.config.js ./
COPY --chown=node:node drizzle ./drizzle
COPY --chown=node:node src ./src
EXPOSE 3000
CMD ["npm", "run", "dev"]

FROM base AS production
ENV NODE_ENV=production
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --chown=node:node src ./src
EXPOSE 3000
CMD ["node", "src/index.js"]
