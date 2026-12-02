# TAS7 - Dockerizar una app de tarjetas con Dockerfile

Aplicación React (Vite) que muestra 10 Pokémon aleatorios de la [PokeAPI](https://pokeapi.co/) en tarjetas con nombre, imagen y descripción. Se ejecuta en local con Docker y Docker Compose.

📄 **Informe de la práctica:** [informe.md](informe.md)

![Captura de la aplicación](capturas/01-tarjetas.png)

## Cómo ejecutarlo

1. Crear el archivo de variables a partir del ejemplo:

   ```bash
   cp .env.example .env
   ```

2. Construir y levantar el contenedor:

   ```bash
   docker compose up -d --build
   ```

3. Abrir <http://localhost:8080>.

4. Detener el entorno:

   ```bash
   docker compose down
   ```

## Archivos principales

| Archivo | Función |
|---|---|
| `.env.example` | Plantilla con `VITE_POKEAPI_URL` |
| `src/services/pokeapi.js` | Consultas a la PokeAPI |
| `src/components/PokemonCard.jsx` | Tarjeta de cada Pokémon |
| `Dockerfile` | Compilación con Node y servidor Nginx (multi-etapa) |
| `docker-compose.yml` | Servicio local en el puerto 8080 |
| `.dockerignore` | Excluye `node_modules`, `dist` y `.env` |
