FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages packages
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build --chown=node:node /app ./
# Mount volumes on both: /app/data is the database and /app/media is the uploads.
RUN mkdir -p media data && chown node:node media data
USER node
EXPOSE 3000
CMD ["sh", "-c", "npm run db:migrate && npm start"]
