# 1. Título

Práctica 7: Dockerizar una app de tarjetas con Dockerfile

Estudiante: Wilmer Alexander Ruilova Merchan  
Materia: Tendencias Tecnológicas  
Docente: Marco Guaman  
Fecha: 2 de diciembre de 2026

## 2. Tiempo de duración

Desarrollo de la aplicación, configuración de Docker y comprobaciones: aproximadamente 20 minutos. Este tiempo no incluye la revisión del informe ni la grabación del audio.

## 3. Fundamentos

React es una biblioteca de JavaScript para construir interfaces a partir de componentes. Cada componente es una función que devuelve lo que se muestra en pantalla. En esta práctica se creó el componente `PokemonCard`, que dibuja una tarjeta, y el componente `App`, que consulta los datos y repite la tarjeta diez veces. El proyecto se generó con Vite, una herramienta que prepara el entorno de desarrollo y compila la aplicación en archivos estáticos.

La PokeAPI es una API pública y gratuita que entrega información de Pokémon en formato JSON. Para cada Pokémon se usaron dos recursos. El recurso `/pokemon/{id}` entrega la imagen oficial. El recurso `/pokemon-species/{id}` entrega el nombre y las descripciones en varios idiomas. Para que los Pokémon cambien en cada carga, la aplicación consulta cuántas especies existen y elige diez números al azar sin repetir.

Las variables de entorno permiten cambiar un valor sin tocar el código. La URL base de la API se guardó en un archivo `.env` con el nombre `VITE_POKEAPI_URL`. Vite solo entrega al navegador las variables que empiezan con `VITE_`, y su valor se fija al compilar. Por eso no sirven para guardar contraseñas. El archivo `.env.example` sirve como plantilla para quien descargue el proyecto.

Docker permite empaquetar la aplicación en una imagen. El Dockerfile de esta práctica es multi-etapa. La primera etapa usa Node para instalar las dependencias y compilar. La segunda etapa usa Nginx, un servidor web ligero, y solo recibe la carpeta compilada. Así la imagen final no incluye Node ni `node_modules`.

El archivo `.dockerignore` indica qué carpetas no se envían a Docker al construir la imagen, como las dependencias, las compilaciones previas y el `.env` local. Docker Compose reúne la configuración del servicio en `docker-compose.yml`. Allí se indica cómo construir la imagen, qué argumento recibe y qué puerto se expone. Compose lee el `.env` de la carpeta y pasa la URL como argumento de construcción.

<img src="capturas/01-tarjetas.png" width="800" alt="Aplicación mostrando diez tarjetas de Pokémon">

Figura 1. La aplicación muestra diez tarjetas con número, nombre, imagen y descripción obtenidos de la PokeAPI.

## 4. Conocimientos previos

- Usar la terminal y comandos básicos.
- Reconocer una imagen, un contenedor y un puerto en Docker.
- Entender qué es una API y el formato JSON.
- Conocer HTML, CSS y JavaScript básico.

## 5. Objetivos a alcanzar

- Crear una aplicación React que muestre diez Pokémon en tarjetas.
- Configurar la URL de la API mediante variables de entorno.
- Escribir un Dockerfile multi-etapa y un archivo `.dockerignore`.
- Ejecutar la aplicación con Docker Compose y detener el entorno al terminar.

## 6. Equipo necesario

Computadora con Windows, Node.js 24.16.0, npm 11.12.1, Docker 29.9.2, Docker Compose 5.6.1 y navegador web. Las versiones usadas en el proyecto y en los contenedores fueron React 19.3.1, Vite 8.4.1, Node 22.23.5 (etapa de compilación) y Nginx 1.31.10 (servidor).

## 7. Material de apoyo

Indicaciones de TAS7 en el EVA, plantilla de informe del docente y documentación oficial de React, Vite, PokeAPI, Docker y Nginx. Los enlaces están en la bibliografía.

## 8. Procedimiento

### Paso 1. Crear el proyecto React

Se generó el proyecto con Vite y se instalaron las dependencias:

```bash
npm create vite@latest pokedex-react -- --template react
cd pokedex-react
npm install
```

Se eliminaron los archivos de ejemplo de la plantilla (`App.css` y las imágenes de `src/assets`).

### Paso 2. Configurar las variables de entorno

En la carpeta del proyecto se creó el archivo `.env` con la URL base de la API:

```env
VITE_POKEAPI_URL=https://pokeapi.co/api/v2
```

También se creó [.env.example](.env.example) con la misma variable como plantilla. El archivo `.env` queda excluido mediante `.gitignore`. Para repetir el despliegue se necesita copiar `.env.example` como `.env` antes de iniciar Compose.

### Paso 3. Desarrollar la interfaz

Se creó [src/services/pokeapi.js](src/services/pokeapi.js), que lee la URL con `import.meta.env.VITE_POKEAPI_URL`. Primero consulta `/pokemon-species?limit=1` para conocer el total de especies y elige diez números al azar. Luego, para cada número, consulta la imagen y la especie. La descripción se toma en español y, si no existe, en inglés.

Se creó [src/components/PokemonCard.jsx](src/components/PokemonCard.jsx) para mostrar cada tarjeta. En [src/App.jsx](src/App.jsx) se cargan los datos al abrir la página y se agregó el botón **Mostrar otros 10** para traer un grupo nuevo. Los estilos de [src/index.css](src/index.css) usan una cuadrícula que se adapta al ancho de la pantalla.

Se comprobó que el proyecto compilara sin errores:

```bash
npm run build
```

### Paso 4. Crear el archivo `.dockerignore`

Se creó [.dockerignore](.dockerignore) para omitir `node_modules`, `dist`, el `.env` local, la carpeta `.git`, las capturas y el informe. Así el contexto de construcción es más pequeño y no se copian archivos locales a la imagen.

### Paso 5. Redactar el Dockerfile multi-etapa

Se creó [Dockerfile](Dockerfile) con dos etapas:

- **Etapa `build`** (`node:22-alpine`): copia `package.json` y `package-lock.json`, ejecuta `npm ci`, copia el código, recibe `VITE_POKEAPI_URL` como `ARG` y ejecuta `npm run build`.
- **Etapa final** (`nginx:alpine`): copia la carpeta `dist` a `/usr/share/nginx/html` y expone el puerto 80.

### Paso 6. Definir el archivo de Compose

Se creó [docker-compose.yml](docker-compose.yml) con el servicio `pokedex`. En `build.args` se pasa `VITE_POKEAPI_URL: ${VITE_POKEAPI_URL}`, que Compose toma del `.env`. La imagen se nombró `pokedex-react:1.0` y el puerto quedó como `8080:80`.

Se revisó la configuración antes de iniciar:

```bash
docker compose config
```

La salida mostró `VITE_POKEAPI_URL: https://pokeapi.co/api/v2` dentro de `args`, lo que confirma que Compose leyó el `.env`.

### Paso 7. Construir, ejecutar y validar

Desde la carpeta del proyecto se ejecutaron estos comandos:

```bash
docker compose up -d --build
docker compose ps
```

Docker descargó las imágenes de Node y Nginx, instaló las dependencias, compiló la aplicación y creó el contenedor `pokedex-react`. El estado quedó en `Up` con el puerto `0.0.0.0:8080->80/tcp`. La imagen final ocupa 103 MB.

Se abrió `http://localhost:8080` y aparecieron las diez tarjetas. Desde la consola del navegador se contaron 10 tarjetas y 10 imágenes cargadas, sin errores. Al pulsar **Mostrar otros 10** o recargar la página, aparecieron Pokémon distintos.

<img src="capturas/02-otra-carga.png" width="800" alt="Segunda carga con otros diez Pokémon">

Figura 2. Al recargar la página se muestran otros diez Pokémon elegidos al azar.

También se comprobó dentro del contenedor que la URL de la API quedó incluida en el JavaScript compilado:

```bash
docker exec pokedex-react sh -c "grep -o 'https://pokeapi.co/api/v2' /usr/share/nginx/html/assets/*.js"
```

### Paso 8. Detener el entorno

Al terminar las pruebas se ejecutó:

```bash
docker compose down
docker compose ps
```

Compose detuvo y eliminó el contenedor y la red. La última consulta ya no mostró servicios en ejecución.

## 9. Resultados

| Comprobación | Resultado |
|---|---|
| Compilación local | `npm run build` sin errores |
| Variables de entorno | `.env` y `.env.example` con `VITE_POKEAPI_URL` |
| Archivo de Compose | Configuración válida y argumento leído del `.env` |
| Imagen | `pokedex-react:1.0`, 103 MB, servida con Nginx |
| Contenedor | En ejecución en `http://localhost:8080` |
| Tarjetas | 10 tarjetas con nombre, imagen y descripción |
| Pokémon aleatorios | Cambian en cada carga y con el botón |
| Cierre | Contenedor y red eliminados con `docker compose down` |

Durante las pruebas algunos nombres aparecían con la forma del Pokémon, por ejemplo `urshifu-single-strike`. Se corrigió usando el nombre de la especie. Algunas descripciones tienen palabras pegadas, como "ydescargará", porque así vienen en los datos de la API.

La práctica permitió empaquetar una aplicación React en una imagen ligera y levantarla con un solo comando. La URL de la API se cambia desde el `.env` sin modificar el código.

## 10. Bibliografía

- Meta Platforms, Inc. (s. f.). *Synchronizing with Effects*. https://react.dev/learn/synchronizing-with-effects
- Vite. (s. f.). *Env Variables and Modes*. https://vite.dev/guide/env-and-mode
- PokeAPI. (s. f.). *Documentation*. https://pokeapi.co/docs/v2
- Docker, Inc. (s. f.). *Multi-stage builds*. https://docs.docker.com/build/building/multi-stage/
- Docker, Inc. (s. f.). *Build context: .dockerignore files*. https://docs.docker.com/build/concepts/context/#dockerignore-files
- Docker, Inc. (s. f.). *Compose Build Specification*. https://docs.docker.com/reference/compose-file/build/
- Docker Official Images. (s. f.). *Nginx*. https://hub.docker.com/_/nginx
- Guaman, M. (s. f.). *Plantilla de informe de Tendencias Tecnológicas*. https://github.com/maguaman2/informe-tendencias
