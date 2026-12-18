# syntax=docker/dockerfile:1
# Next.js 15 — Coolify / Docker (Dockerfile build pack).
# NEXT_PUBLIC_* values are baked into the client bundle at build time,
# so set them as Build Arguments (or change the defaults below) before building.

FROM node:20-bookworm-slim AS builder
WORKDIR /app
ENV CI=true
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS=--max-old-space-size=4096

ARG NEXT_PUBLIC_API_URL=https://server.7zar.com
ARG NEXT_PUBLIC_SITE_URL=https://7zar.com
ARG NEXT_PUBLIC_SITE_NAME="سون زر"
ARG NEXT_PUBLIC_SITE_DESCRIPTION=""
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_SITE_NAME=$NEXT_PUBLIC_SITE_NAME
ENV NEXT_PUBLIC_SITE_DESCRIPTION=$NEXT_PUBLIC_SITE_DESCRIPTION

COPY package.json package-lock.json ./

# NOTE: do not COPY the project .npmrc here; it would override the registry set below.
RUN set -eux; \
    success=0; \
    for registry in \
        "https://package-mirror.liara.ir/repository/npm/" \
        "https://registry.npmmirror.com" \
        "https://registry.npmjs.org"; \
    do \
      echo "==> npm install via ${registry}"; \
      npm config set registry "${registry}"; \
      npm config set fetch-timeout 600000; \
      npm config set fetch-retries 10; \
      npm config set fetch-retry-mintimeout 20000; \
      npm config set fetch-retry-maxtimeout 120000; \
      npm config set maxsockets 12; \
      rm -rf node_modules; \
      if NODE_ENV=development npm_config_registry="${registry}" npm install --include=dev --no-audit --no-fund --prefer-online; then \
        if test -x node_modules/.bin/next; then success=1; break; fi; \
      fi; \
      echo "==> failed on ${registry}, trying next mirror..."; \
    done; \
    test "${success}" -eq 1; \
    node -v; npm -v; ./node_modules/.bin/next --version

COPY . .
RUN NODE_ENV=production ./node_modules/.bin/next build

FROM node:20-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
