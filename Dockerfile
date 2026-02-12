# ---Base---
FROM node:24-alpine AS base
WORKDIR /app
RUN apk add --no-cache curl

# ---Dependencies---
FROM base AS deps
COPY package*.json ./
RUN npm ci


# ---Development---
FROM deps AS dev
COPY . .
RUN npx prisma generate
EXPOSE 5000
CMD ["npm", "run", "start:dev"]

# ---Build---
FROM deps AS build
COPY . .
RUN npx prisma generate
RUN npm run build

# ---Production---
FROM base AS prod
COPY package*.json ./

# install only prod deps
# prisma and tsx should be in the dependencies
RUN npm ci --omit=dev
RUN npm install tsx

COPY --from=build /app/dist ./dist
COPY prisma ./prisma

EXPOSE 5000

CMD ["sh", "-c", "npx prisma migrate deploy && npx prisma db seed && node dist/main"]
