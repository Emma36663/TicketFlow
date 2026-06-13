# Stage 1: Build
FROM node:20-alpine AS builder

RUN apk add --no-cache build-essential python3

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

RUN npm run build

# Stage 2: Production
FROM node:20-alpine AS runner

RUN apk add --no-cache build-essential python3

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/package.json /app/package-lock.json ./

RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

RUN mkdir -p /app/data

# PORT is auto-injected by the hosting platform (Railway, Render, etc.)
# Persistent disk / data volume should be mounted at /app/data
CMD ["node", "server.js"]
