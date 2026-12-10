# Multi-stage image: the frontend is built with Node and served by the
# Express application, which also serves the API.
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY server/package.json server/
COPY apps/bloglist/package.json apps/bloglist/
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
COPY server/package.json server/
COPY apps/bloglist/package.json apps/bloglist/
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/server/src server/src
COPY --from=build /app/apps/bloglist/dist apps/bloglist/dist
USER node
EXPOSE 3001
CMD ["node", "server/src/index.js"]
