FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
# Generate Prisma client into src/generated/
RUN npx prisma generate
# Compile TypeScript to dist/
RUN npm run build
# Copy generated client to dist/ so runtime require('../generated/...') resolves correctly
RUN cp -r src/generated dist/

FROM node:22-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

# Copy compiled app (includes dist/generated/)
COPY --from=builder /app/dist ./dist
# Copy Prisma schema + migrations for migrate deploy
COPY prisma ./prisma
# Copy Prisma config (Prisma v7 CLI has a bundled TS runner to read this)
COPY prisma.config.ts ./

EXPOSE 3000
# Run migrations then start the server
CMD ["sh", "-c", "node_modules/.bin/prisma migrate deploy && node dist/index.js"]
