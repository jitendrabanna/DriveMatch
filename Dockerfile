FROM node@sha256:06d7adf3e0ef61a13f1d28682726366f97a15aa1888c934d3ecec86c33918b53 AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
FROM base AS app
RUN apk add --no-cache poppler-utils=25.12.0-r1 font-dejavu=2.37-r6 && npm run build:api && mkdir -p /app/storage && chown node:node /app/storage
USER node
CMD ["node", "dist/main.js"]
FROM base AS web
RUN npm run build:web && chown -R node:node /app/web/.next
USER node
CMD ["node", "node_modules/next/dist/bin/next", "start", "web", "-H", "0.0.0.0"]
