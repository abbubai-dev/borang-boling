# --- Stage 1: Build Frontend with Bun ---
FROM oven/bun:1 AS builder

WORKDIR /app

# Copy package definitions & install
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile

# Copy source code & public files
COPY . .

# Pass build environment variables
ARG VITE_GAS_API_URL
ENV VITE_GAS_API_URL=$VITE_GAS_API_URL

# Build Vite dist
RUN bun run build

# --- Stage 2: Serve static app via lightweight Nginx ---
FROM nginx:alpine

# Copy static assets
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80