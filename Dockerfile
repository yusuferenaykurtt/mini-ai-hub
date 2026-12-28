FROM node:24-slim AS derleme
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV DB_YOLU=/app/veri/hub.db

COPY --from=derleme /app/.next/standalone ./
COPY --from=derleme /app/.next/static ./.next/static
COPY --from=derleme /app/public ./public
COPY --from=derleme /app/veriler ./veriler
RUN mkdir veri && chown node:node veri

USER node
EXPOSE 3000
CMD ["node", "server.js"]