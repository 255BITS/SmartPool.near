# Shared trust stage: dependency downloads AND the final runtime need the fix.
# Alpine's 2026-10-20 update removes the compromised emSign/AAA root paths.
FROM node:26.15.1-alpine3.25@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS trusted
# Prisma detects Alpine's OpenSSL ABI during installation and again at startup.
RUN apk add --no-cache 'ca-certificates>=20261020-r0' openssl && update-ca-certificates
ENV NODE_OPTIONS="--use-openssl-ca" \
    SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt \
    SSL_CERT_DIR=/etc/ssl/certs \
    npm_config_cafile=/etc/ssl/certs/ca-certificates.crt \
    npm_config_strict_ssl=true

# Stage 1: Build the app
FROM trusted AS builder

WORKDIR /app

# Install dependencies for node-gyp
RUN apk add --no-cache python3 make g++

# Install the reviewed dependency graph.
COPY package.json package-lock.json ./
RUN npm ci

# Copy all application files, including the prisma directory
COPY . .

# Generate the database client before Next.js loads the API routes.
RUN ./node_modules/.bin/prisma generate
RUN npm run build

# The runtime needs production modules and built pages. Next recreates its cache.
RUN npm prune --omit=dev --no-audit --no-fund && rm -rf .next/cache

# Stage 2: Create the production image
FROM trusted

WORKDIR /app

# Copy necessary files from the builder stage
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/package.json ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.js ./

# Add the migration and start command
CMD ["sh", "-c", "npm run migrate && npm start"]

# Expose the necessary port
EXPOSE 8254
