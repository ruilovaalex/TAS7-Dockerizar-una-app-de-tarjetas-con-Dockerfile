# ---------- Etapa 1: compilación ----------
FROM node:22-alpine AS build

WORKDIR /app

# Primero se copian solo los manifiestos para aprovechar la caché de capas
COPY package.json package-lock.json ./
RUN npm ci

# Copia del código fuente
COPY . .

# La URL de la API llega desde docker-compose como argumento de construcción.
# Vite la incrusta en el JavaScript durante "npm run build".
ARG VITE_POKEAPI_URL
ENV VITE_POKEAPI_URL=$VITE_POKEAPI_URL

RUN npm run build

# ---------- Etapa 2: servidor web ligero ----------
FROM nginx:alpine

# Solo se copian los archivos estáticos generados; Node no llega a la imagen final
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
