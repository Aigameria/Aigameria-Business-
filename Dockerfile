# AIGAMERIA Business OS — production server image (frontend + API).
# Build-time public configuration: leave VITE_UK_API_BASE empty for local
# prototype mode, or set it to "/" so the served frontend uses this server's API.
FROM node:22-slim AS build
WORKDIR /app
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
COPY package.json .npmrc ./
RUN npm install
COPY . .
ARG VITE_UK_API_BASE=""
ENV VITE_UK_API_BASE=${VITE_UK_API_BASE}
RUN npm run build

FROM node:22-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    PORT=8080 \
    SERVE_STATIC=true \
    AUTO_MIGRATE=true
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates poppler-utils tesseract-ocr tesseract-ocr-eng \
  && rm -rf /var/lib/apt/lists/*
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/tsconfig.json ./tsconfig.json
COPY --from=build /app/dist ./dist
COPY --from=build /app/server ./server
COPY --from=build /app/src ./src
RUN useradd --create-home --uid 10001 aigameria \
  && chown -R aigameria:aigameria /app
USER aigameria
EXPOSE 8080
# Migrations run automatically on startup when DATABASE_URL is configured.
# Without DATABASE_URL the server still starts and /api/health honestly reports
# BLOCKED; no protected endpoint serves data.
CMD ["npm", "start"]
