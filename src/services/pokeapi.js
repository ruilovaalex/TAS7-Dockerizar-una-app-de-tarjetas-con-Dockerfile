// URL base leída desde la variable de entorno (archivo .env).
// Vite solo expone al navegador las variables que empiezan con VITE_.
const API_URL = import.meta.env.VITE_POKEAPI_URL;

const TOTAL_POKEMON = 10;

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Error ${response.status} al consultar ${url}`);
  }
  return response.json();
}

// Busca una descripción en español; si no existe, usa la de inglés.
function getDescription(species) {
  const entries = species.flavor_text_entries;
  const entry =
    entries.find((e) => e.language.name === 'es') ??
    entries.find((e) => e.language.name === 'en');
  // La API trae saltos de línea y caracteres de control; se limpian.
  return entry ? entry.flavor_text.replace(/[\n\f\r]/g, ' ') : 'Sin descripción.';
}

// Genera "cantidad" números distintos entre 1 y "maximo".
function getRandomIds(cantidad, maximo) {
  const ids = new Set();
  while (ids.size < cantidad) {
    ids.add(Math.floor(Math.random() * maximo) + 1);
  }
  return [...ids];
}

export async function getPokemons() {
  if (!API_URL) {
    throw new Error('No se definió VITE_POKEAPI_URL en el archivo .env');
  }

  // 1. Se pregunta a la API cuántas especies existen (campo "count").
  const { count } = await getJson(`${API_URL}/pokemon-species?limit=1`);

  // 2. Se eligen 10 IDs al azar, sin repetir; cambian en cada recarga.
  const ids = getRandomIds(TOTAL_POKEMON, count);

  // 3. Detalle (imagen) y especie (descripción) de cada uno, en paralelo.
  return Promise.all(
    ids.map(async (id) => {
      const pokemon = await getJson(`${API_URL}/pokemon/${id}`);
      const species = await getJson(`${API_URL}/pokemon-species/${id}`);
      return {
        id: pokemon.id,
        // El nombre de la especie evita formas como "urshifu-single-strike"
        name: species.name,
        image:
          pokemon.sprites.other['official-artwork'].front_default ??
          pokemon.sprites.front_default,
        description: getDescription(species),
      };
    }),
  );
}
