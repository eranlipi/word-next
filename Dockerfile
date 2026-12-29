FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/core/package.json packages/core/package.json
COPY packages/core/cli packages/core/cli
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build --chown=node:node /app ./
RUN mkdir -p media && chown node:node media
USER node
EXPOSE 3000
CMD ["sh", "-c", "npm run db:migrate && npm start"]
